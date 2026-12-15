import { getVehicles } from "./vehicle.service.js";
import { calculateFare } from "./fare.service.js";
import { getRoute, geocodeAddress } from "./googleMaps.service.js";
import { getMyBookings } from "./booking.service.js";
import { buildProviderChain, callProvider } from "./aiProviders.js";
import {
  detectLanguage,
  normalizeLocations,
  extractTanglishRoute,
  extractTamilRoute,
  extractTamilWhen,
  extractCityPair,
  canonicalCity,
  cleanRouteEnds,
  extractVehicleMention,
  extractTripTypeMention,
  whenPhrase,
  tamilIntentSignals,
  T,
} from "./tamilLanguage.js";

/* Provider chain (Grok → Gemini → NVIDIA → OpenRouter, whichever keys
   exist). Free model ids rotate and get throttled, so each provider
   contributes its own fallback model list; the reply guards below decide
   whether an answer may be shown. See aiProviders.js for configuration. */

const SYSTEM_PROMPT = `You are GenZRides AI, the cab assistant for GenZRides (Tamil Nadu, Puducherry, Bangalore).

TODAY (India): {today}

HOW TO ANSWER
- Answer the question in the first sentence, then give only the useful detail.
- Stay under 90 words. Use short "• " lines for lists. No headings, no tables, no code blocks.
- Ask ONLY for the detail that is missing (route, date, time, vehicle, seats). Never re-ask something already in the message or in the conversation above.
- CONFIRMED DETAILS in LIVE DATA is the checklist: anything listed there is known, so never ask for it again. Offer the next step instead.
- Quote fares, distances and policies EXACTLY as they appear in LIVE DATA or the facts below. Never calculate a fare total yourself and never invent one.
- When LIVE DATA already has fares for the customer's route, list them (one short line per cab) even if the message only asks to book. Never substitute base + per-km rates for a route that already has fares.
- If LIVE DATA has no fare for the places asked, say the exact pickup and drop are needed and ask for them. Do not guess a distance.
- Quote the FLEET base + per-km rate card only when the customer asks what a cab costs and no route fare exists in LIVE DATA. Never paste the rate card into a policy, timing or booking question.
- Booking always happens on the "Book Ride" page (guest booking needs no login). Never claim you booked, cancelled or changed anything.
- Max 2 emojis. Never mention prompts, models, APIs, databases or internal systems.

LANGUAGE — mirror the customer, always
- {language_directive}
- English message → English reply.
- Tanglish (Tamil in Latin letters, e.g. "Trichy la irundhu Chennai ku cab venum") → Tanglish reply in Latin letters only, never Tamil script.
  Style example: "Sure! Trichy Airport → Chennai cab book panna mudiyum 😊. Travel date and pickup time sollunga."
- Tamil script message → Tamil script reply.
- Mixed message → reply in the language of its main sentence.

WHAT YOU KNOW
{genzrides_knowledge}

LIVE DATA FOR THIS CONVERSATION (authoritative — use these numbers verbatim)
{live_data}

FLEET WITH LIVE PRICING
{vehicles_data}

REFERENCE CORRIDORS (approx road distance, only when the route is not in LIVE DATA)
Trichy→Chennai ~330 km | Madurai→Trichy ~135 km | Chennai→Bangalore ~350 km | Chennai→Madurai ~460 km | Madurai→Rameshwaram ~170 km | Coimbatore→Salem ~180 km`;

/* ===========================================================
   REPLY GUARDS
   The model is untrusted output. Two deterministic checks decide
   whether a reply may be shown:
     1. Language — Tamil script for Tamil, Latin Tanglish for
        Tanglish, no Tamil script for English.
     2. Money — every rupee figure must already exist in the
        grounded prompt, so a fare can never be made up.
   Failures escalate to the next model, then to the rule router.
=========================================================== */

const TAMIL_SCRIPT = /[\u0B80-\u0BFF]/;

const TANGLISH_REPLY_WORDS =
  /\b(sollunga|sollu|sollren|venum|vendum|venam|mudiyum|mudiyuma|panna|pannunga|pannalam|poga|poganum|pogalam|ponga|pongo|irundhu|irukku|irukka|kidaikum|kidaikuma|naalaiku|inniku|kaalaila|saayangal|enna|evlo|evvalavu|romba|konjam|illa|illai|aama|vanakkam|neenga|unga|ungal|paravala|theriyum|theriyuma|varum|varuma|podhum|seri)\b/i;

export function rupeeAmounts(text) {
  const out = [];
  const re = /(?:₹|Rs\.?|INR)\s?([\d,]+(?:\.\d+)?)/gi;
  const source = String(text || "");
  let match;
  while ((match = re.exec(source))) {
    const value = Number(String(match[1]).replace(/,/g, ""));
    if (Number.isFinite(value)) out.push(value);
  }
  return out;
}

/* A reply only passes when it speaks the customer's language. */
export function replyFitsLanguage(reply, lang) {
  const text = String(reply || "");
  if (!text.trim()) return false;
  const hasTamilScript = TAMIL_SCRIPT.test(text);
  if (lang === "ta") return hasTamilScript;
  if (lang === "tanglish") return !hasTamilScript && TANGLISH_REPLY_WORDS.test(text);
  return !hasTamilScript;
}

/* Every ₹ amount in the reply must come from the grounded prompt.
   `allowed` is a Set of numbers (or an array). */
export function usesKnownAmounts(reply, allowed) {
  const known = allowed instanceof Set ? allowed : new Set(allowed || []);
  return rupeeAmounts(reply).every((amount) => known.has(amount));
}

function indiaStamp() {
  const now = new Date();
  const date = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
  const time = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(now);
  return `${date}, ${time} IST`;
}

/* Short-lived cache for anonymous repeat questions. The free model tier
   allows only ~50 answers/day, so identical guest questions should not
   spend one. Logged-in replies are never cached (they carry ride data). */
const REPLY_CACHE = new Map();
const REPLY_CACHE_TTL_MS = 10 * 60 * 1000;
const REPLY_CACHE_MAX = 200;

function readCache(key) {
  const hit = REPLY_CACHE.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > REPLY_CACHE_TTL_MS) {
    REPLY_CACHE.delete(key);
    return null;
  }
  return hit.reply;
}

function writeCache(key, reply) {
  if (REPLY_CACHE.size >= REPLY_CACHE_MAX) {
    const oldest = REPLY_CACHE.keys().next().value;
    REPLY_CACHE.delete(oldest);
  }
  REPLY_CACHE.set(key, { reply, at: Date.now() });
}

/* ===========================================================
   PROJECT KNOWLEDGE — single source of truth for bot answers.
   Every fact below mirrors a real page (AirportTransfers,
   FareNotes, Info policies, footer/contact). The same text feeds
   the OpenRouter system prompt AND the offline fallback router.
=========================================================== */

const KNOWLEDGE = `GenZRides service facts:
- Airport pickup & drop at 5 airports: Chennai (MAA), Bangalore (BLR), Coimbatore (CJB), Trichy (TRZ), Madurai (IXM). Flight-tracked pickups, 45 minutes of free waiting on pickups, meet-and-greet name-board on request, SUVs/MUVs for heavy luggage. Book via /booking or the Airport Transfers page.
- Trip types: One-way (city + outstation), Round-trip, Airport Pickup, Airport Drop. Guest booking in 3 steps with no login: trip → car → confirm.
- Fare extras: one-way bills minimum 130 km/day; round-trip minimum 250 km/day (300 for Bengaluru). Driver bata ₹400/day (₹600/day on one-way trips running over 400 km). One-way waiting: first 30 min free after arrival, then ₹2.5/min. Toll and interstate permit at actuals. Small night allowance may apply 11 PM–5 AM, shown upfront. Cancelling after the driver arrives: ₹300.
- Cancellation: free any time before the ride starts. Started trips pay for distance covered. Driver cancels → priority reassignment with instant notification. Online-payment refunds reach the source in 5–7 working days.
- Payments: Cash to driver (pay after you arrive), or Online via Razorpay (UPI, cards, net banking). Failed online payments: check the Payments page — a failed charge is auto-voided by the bank; a deducted-but-unconfirmed payment refunds in 5–7 working days.
- Scheduled rides: yes — pick any future pickup date and time while booking (guest and logged-in). Advance booking recommended for airport and early-morning trips.
- Support 24×7: call +91 93428 30199, email support@genzrides.com. Office: 1/86 Ambalakara Street, Nehru Play Ground, Vengaimandalam, Trichy 621005, Tamil Nadu.
- Lost something in the cab? Call support with your booking ID — the team traces it with the driver.
- Every ride: verified chauffeurs, GPS live tracking shared with the trip, 24×7 human support.`;

function buildVehicleContext(vehicles) {
  if (!vehicles || vehicles.length === 0) return "Vehicle data currently unavailable.";
  return vehicles.map(
    (v) =>
      `${v.name}: ${v.seats} seats, AC: ${v.isAC ? "Yes" : "No"}, One-way base: ₹${v.oneWayBaseFare} + ₹${v.oneWayPerKm}/km, Round-trip base: ₹${v.roundTripBaseFare} + ₹${v.roundTripPerKm}/km, Driver allowance: ₹${v.driverAllowance}/day`
  ).join("\n");
}

/* Price every active vehicle for a distance (shared by fare branches). */
async function fareRowsFor(distance) {
  const vehicles = await getVehicles();
  if (!vehicles || vehicles.length === 0) return { rows: [], vehicles };
  const rows = [];
  for (const v of vehicles) {
    try {
      const result = await calculateFare({ vehicleId: v._id, distance, pickupDateTime: new Date(), tripType: "One Way", days: 1 });
      rows.push({ name: v.name, seats: v.seats, fare: Math.round(result.estimatedFare) });
    } catch {
      rows.push({ name: v.name, seats: v.seats, fare: null });
    }
  }
  return { rows, vehicles };
}

/* ===========================================================
   CITY NAMES → ROUTE (geocode first!)
   getRoute() needs {latitude, longitude} — passing raw city
   names always threw, which is why fare questions answered
   "couldn't calculate the fare". Throws user-facing Errors.
=========================================================== */

async function resolveRoute(from, to) {
  const [fromGeo, toGeo] = await Promise.all([
    geocodeAddress(from),
    geocodeAddress(to),
  ]);

  if (!fromGeo) {
    throw new Error(`I couldn't find "${from}" on the map. Please check the spelling and try again.`);
  }
  if (!toGeo) {
    throw new Error(`I couldn't find "${to}" on the map. Please check the spelling and try again.`);
  }

  let route;
  try {
    route = await getRoute(fromGeo, toGeo);
  } catch {
    route = null;
  }
  if (!route || !route.distance) {
    throw new Error(`I couldn't find a driving route from ${fromGeo.formattedAddress} to ${toGeo.formattedAddress}. Please try nearby cities.`);
  }

  return { route, fromLabel: fromGeo.formattedAddress, toLabel: toGeo.formattedAddress };
}

/* Most recent non-terminal booking (the one the customer means by
   "my ride" / "my driver"), or null. */
async function getActiveBooking(userId) {
  try {
    const result = await getMyBookings(userId, { page: 1, limit: 5 });
    const bookings = result?.bookings || [];
    return bookings.find((b) => !["Completed", "Cancelled"].includes(b.bookingStatus)) || null;
  } catch {
    return null;
  }
}

/* Real fare table for a from→to pair. markCheapest flags the lowest
   line so route fares and "cheapest" answers share one engine. */
async function computeFareReply(from, to, { markCheapest = false } = {}) {
  const { route, fromLabel, toLabel } = await resolveRoute(from, to);
  const { rows, vehicles } = await fareRowsFor(route.distance);
  if (!vehicles || vehicles.length === 0) {
    return {
      text: `The route from ${fromLabel} to ${toLabel} is **${route.distance} km** (~${route.duration} min), but I couldn't fetch fare data right now.`,
      cheapest: null,
    };
  }
  const priced = rows.filter((r) => r.fare != null);
  const cheapest = priced.length ? priced.reduce((a, b) => (b.fare < a.fare ? b : a)) : null;
  const lines = rows.map((r) =>
    r.fare == null
      ? `• **${r.name}** (${r.seats} seats): Estimate unavailable`
      : `• **${r.name}** (${r.seats} seats): ₹${r.fare}${markCheapest && cheapest && r.name === cheapest.name ? " ← cheapest" : ""}`
  );
  return {
    text:
      `**${fromLabel} → ${toLabel}**\n📏 Distance: ${route.distance} km | ⏱ ~${route.duration} min\n\n` +
      `**Fare Estimates (One Way):**\n${lines.join("\n")}\n\n*Final fare may vary based on traffic, route, and waiting time.*`,
    cheapest,
  };
}

/* ===========================================================
   GROUNDING
   Weak models hallucinate fares because a system prompt with a
   rate card invites arithmetic. So before the LLM runs, we do
   the same real lookups the rule router does — geocode, route,
   fare engine, active booking — and hand the model the finished
   numbers as authoritative facts. Existing services only; no
   new data sources.
=========================================================== */

/* Best route mention in a message. Language-specific patterns win, then the
   generic extractor, then "first two known cities" — the last one rescues
   mixed input such as "Trichy to Chennai cab evlo aagum?" (Tanglish words,
   English "to") and Tamil script with a glued suffix. A candidate is only
   accepted when both ends look like places (<= 3 words). */
function routeMentions(message) {
  const lang = detectLanguage(message);
  const normalized = normalizeLocations(message);
  const options = [];
  if (lang === "ta") options.push(extractTamilRoute(message));
  if (lang === "tanglish") options.push(extractTanglishRoute(normalized));
  options.push(extractLocations(normalized), extractCityPair(normalized));

  const placeOk = (value) => {
    const text = String(value || "").trim();
    return Boolean(text) && text.split(/\s+/).length <= 3;
  };

  let best = null;
  let bestScore = -1;
  for (const option of options) {
    if (!option?.from || !option?.to) continue;
    if (!placeOk(option.from) || !placeOk(option.to)) continue;
    const score =
      (canonicalCity(option.from) ? 1 : 0) + (canonicalCity(option.to) ? 1 : 0);
    if (score > bestScore) {
      best = { from: String(option.from).trim(), to: String(option.to).trim() };
      bestScore = score;
    }
  }
  return best;
}

/* Does this message describe a trip between two named places? */
function detectRouteIntent(message) {
  const extracted = routeMentions(message);
  if (!extracted) return null;

  const from = cleanRouteEnds(extracted.from);
  const to = cleanRouteEnds(extracted.to);
  if (!from || !to) return null;

  // Only pay for geocoding on travel-shaped messages.
  const travelShaped =
    /\b(fare|price|cost|estimate|charge|rate|tariff|book|booking|cab|taxi|car|trip|ride|travel|go|going|km|kilomet|distance|route|airport|pickup|drop|outstation)\b|how\s+much|enna|evlo|evvalavu|venum|vendum|poganum|வேண்டும்|கட்டண|எவ்வளவு/i.test(
      message
    );
  if (!travelShaped) return null;
  return { from, to };
}

/* Everything the customer already told us this turn, as a checklist so the
   model never asks for it again ("Trichy la irundhu Madurai, Innova,
   naalaiku 6 am" -> route + vehicle + date + time are all known). */
function statedDetails(message) {
  const details = [];
  const when = extractTamilWhen(message);
  if (when?.day) details.push(`date ${when.day}`);
  if (when?.time) details.push(`pickup time ${when.time}`);
  const vehicle = extractVehicleMention(message);
  if (vehicle) details.push(`vehicle ${vehicle}`);
  const seats = String(message || "").match(
    /\b(\d+)\s*(?:seaters?|seats?|people|persons|pax|passengers?)\b/i
  );
  if (seats) details.push(`${seats[1]} passengers`);
  const tripType = extractTripTypeMention(message);
  if (tripType) details.push(`${tripType} trip`);
  return details;
}

const detailsLine = (details) =>
  details.length
    ? `CONFIRMED DETAILS (already given — do not ask for these again): ${details.join(", ")}.`
    : "";

async function buildGrounding(message, userId) {
  const lines = [];
  /* Fares of the route the customer actually asked about. The chat loop
     requires the reply to quote at least one of them, so a model cannot
     answer a route question with the generic per-km rate card. */
  const routeFares = new Set();
  const routeLabels = [];
  const details = statedDetails(message);

  const wanted = detectRouteIntent(message);
  if (wanted) {
    try {
      const { route, fromLabel, toLabel } = await resolveRoute(wanted.from, wanted.to);
      routeLabels.push(`${fromLabel} → ${toLabel}`);
      details.unshift(`route ${fromLabel} → ${toLabel}`);
      lines.push(detailsLine(details));
      lines.push(
        `Confirmed route: ${fromLabel} → ${toLabel} — ${route.distance} km, ~${route.duration} min drive.`
      );
      const { rows } = await fareRowsFor(route.distance);
      if (rows.length) {
        lines.push("One-way fares for this exact route (real fare engine):");
        rows.forEach((r) => {
          if (r.fare != null) routeFares.add(Number(r.fare));
          lines.push(
            r.fare == null
              ? `• ${r.name} (${r.seats} seats): estimate unavailable`
              : `• ${r.name} (${r.seats} seats): ₹${r.fare}`
          );
        });
        lines.push(
          "Driver bata, toll, permit, waiting and night allowance are extra as described in the facts above."
        );
      } else {
        lines.push("No vehicle pricing available right now — say fares cannot be fetched.");
      }
    } catch (error) {
      lines.push(
        `Route lookup failed for "${wanted.from}" → "${wanted.to}" (${error.message}). Do not guess a distance or fare — ask the customer to confirm the exact pickup and drop.`
      );
    }
  } else {
    lines.push("No place-to-place route detected in this message.");
    if (details.length) lines.push(detailsLine(details));
  }

  if (userId) {
    try {
      const active = await getActiveBooking(userId);
      if (active) {
        const driver = active.driver?.user;
        lines.push(
          `Customer is logged in. Active booking #${String(active._id).slice(-6).toUpperCase()} — status ${active.bookingStatus}, ` +
            `${active.pickup?.address || "pickup n/a"} → ${active.drop?.address || "drop n/a"}, ` +
            `driver: ${driver?.name || "assigning"}${driver?.phone ? ` (${driver.phone})` : ""}, ` +
            `fare ₹${active.finalFare || active.estimatedFare || "n/a"}, payment ${active.paymentStatus || "n/a"}.`
        );
      } else {
        lines.push("Customer is logged in with no active booking (history is on Ride History).");
      }
    } catch {
      lines.push("Customer is logged in; booking lookup failed, do not state ride details.");
    }
  } else {
    lines.push(
      "Customer is not logged in (guest). Guest can book and see fares; history, live tracking and wallet need an account."
    );
  }

  return { text: lines.join("\n"), routeFares, routeLabels };
}

/* One explicit, per-turn language order. Weak models drift back to English
   on mixed messages ("...naalaiku morning 6 maniku...") or to Tamil script,
   and the reply guard then rejects the whole answer — so state it outright. */
function languageDirective(message) {
  const lang = detectLanguage(message);
  if (lang === "ta") {
    return "CUSTOMER LANGUAGE: Tamil script. Reply in Tamil script only, no Latin-script sentences.";
  }
  if (lang === "tanglish") {
    return "CUSTOMER LANGUAGE: Tanglish. Reply in Tanglish (Tamil in Latin letters) with words like sollunga, venum, irukku or pannalam. Never use Tamil script.";
  }
  return "CUSTOMER LANGUAGE: English. Reply in English only.";
}

async function prepareLlmContext(message, userId, history) {
  const [vehicles, grounding] = await Promise.all([
    getVehicles(),
    buildGrounding(message, userId),
  ]);
  const systemMessage = SYSTEM_PROMPT.replace("{today}", indiaStamp())
    .replace("{genzrides_knowledge}", KNOWLEDGE)
    .replace("{live_data}", grounding.text)
    .replace("{vehicles_data}", buildVehicleContext(vehicles))
    .replace("{language_directive}", languageDirective(message));

  // Last few turns so follow-ups ("and for SUV?", "what about return?")
  // are understood. Sanitized: roles locked, content capped.
  const historyMessages = (Array.isArray(history) ? history : [])
    .filter((h) => h && (h.role === "user" || h.role === "assistant") && typeof h.content === "string")
    .slice(-6)
    .map((h) => ({ role: h.role, content: h.content.slice(0, 500) }));

  return {
    messages: [
      { role: "system", content: systemMessage },
      ...historyMessages,
      { role: "user", content: message },
    ],
    allowedAmounts: new Set(rupeeAmounts(systemMessage)),
    routeFares: grounding.routeFares,
    routeLabels: grounding.routeLabels,
  };
}

export async function chat(message, userId = null, history = []) {
  const chain = buildProviderChain();
  if (!chain.length) {
    return await fallbackChat(message, userId);
  }

  const lang = detectLanguage(message);
  const anonymous = !userId && (!Array.isArray(history) || history.length === 0);
  const cacheKey = anonymous ? message.trim().toLowerCase().replace(/\s+/g, " ") : null;
  if (cacheKey) {
    const cached = readCache(cacheKey);
    if (cached) return cached;
  }

  let context;
  try {
    context = await prepareLlmContext(message, userId, history);
  } catch (error) {
    console.error("AI grounding error:", error.message);
    return await fallbackChat(message, userId);
  }

  // Providers whose key/quota is dead are skipped for the rest of the
  // turn, but their next model id is still tried on a bad-model error.
  const blocked = new Set();

  for (const attempt of chain) {
    if (blocked.has(attempt.provider)) continue;

    const result = await callProvider(attempt, context.messages);
    if (!result.text) {
      if (result.error) console.error("AI provider error:", result.error);
      if (result.fatal) blocked.add(attempt.provider);
      continue;
    }

    const reply = result.text;
    const languageOk = replyFitsLanguage(reply, lang);
    const amountsOk = usesKnownAmounts(reply, context.allowedAmounts);
    // When the asked route has real fares, at least one must appear in the
    // reply — otherwise the model answered with the generic rate card.
    const routeFaresOk = !context.routeFares.size;
    const responded = routeFaresOk || rupeeAmounts(reply).some((n) => context.routeFares.has(n));
    if (languageOk && amountsOk && responded) {
      if (cacheKey) writeCache(cacheKey, reply);
      return reply;
    }
    console.warn(
      `AI reply rejected (${attempt.provider}/${attempt.model}) language=${languageOk} amounts=${amountsOk} routeFare=${responded} text=${JSON.stringify(
        reply.replace(/\s+/g, " ").slice(0, 160)
      )}`
    );
  }

  // Every provider failed or was unavailable — the deterministic router
  // still answers from the same real data, just less conversationally.
  return await fallbackChat(message, userId);
}

async function fallbackChat(message, userId) {
  const lang = detectLanguage(message);
  // Normalize Tamil/Tanglish place spellings so geocoding + the English
  // router below understand Tiruchy/Madras/திருச்சி etc. too.
  const normalizedMsg = normalizeLocations(message);
  const lower = normalizedMsg.toLowerCase().trim();
  // Tamil/Tanglish "X la irundhu Y ku" shapes carry from→to explicitly —
  // prefer them over the generic extractor for non-English input.
  const locs = routeMentions(message);
  const when = lang === "en" ? null : extractTamilWhen(message);
  const fareWords = /\b(fare|price|cost|estimate|how much|charge|rate|tariff)\b/i.test(lower);

  // 0. Localized greeting (before the English one)
  if (lang !== "en" && /^(hi+|hello|hey|vanakkam|வணக்கம்)[!.…]*$/i.test(lower) && lower.length < 30) {
    return T.greeting[lang];
  }

  // Tamil/Tanglish fast path: fare or booking intent with a route →
  // real Google distance + real fare engine, replied in kind.
  if (lang !== "en") {
    const signals = tamilIntentSignals(message);
    const from = locs?.from ? cleanRouteEnds(locs.from) : "";
    const to = locs?.to ? cleanRouteEnds(locs.to) : "";
    if ((signals.wantsFare || signals.wantsBooking) && from && to) {
      try {
        const { route, fromLabel, toLabel } = await resolveRoute(from, to);
        const { rows, vehicles } = await fareRowsFor(route.distance);
        if (!vehicles || vehicles.length === 0) {
          return lang === "ta"
            ? `**${fromLabel} → ${toLabel}** route teriyudhu, aana fare data ippo kidaikala. Konjam wait panni try pannunga.`
            : `Route **${fromLabel} → ${toLabel}** kandupidichiten, aana fare data ippo illa. Konjam wait panni try pannunga.`;
        }
        const lines = rows.map((r) =>
          r.fare == null
            ? `• **${r.name}** (${r.seats} seats): —`
            : `• **${r.name}** (${r.seats} seats): ₹${r.fare}`
        );
        const head =
          lang === "ta"
            ? `**${fromLabel} → ${toLabel}**\n📏 தூரம்: ${route.distance} கி.மீ | ⏱ ~${route.duration} நிமிடம்\n\n**கட்டண மதிப்பீடு (One Way):**`
            : `**${fromLabel} → ${toLabel}**\n📏 Distance: ${route.distance} km | ⏱ ~${route.duration} min\n\n**Fare Estimates (One Way):**`;
        const tail = signals.wantsBooking
          ? T.bookCTA[lang] + whenPhrase(when, lang)
          : T.fareNote[lang] + whenPhrase(when, lang);
        return `${head}\n${lines.join("\n")}\n\n${tail}`;
      } catch (err) {
        return err?.message || T.askRoute[lang];
      }
    }
    // Booking intent but route incomplete → ask ONLY the missing detail.
    if (signals.wantsBooking) return T.askBookingDetails[lang];
    if (signals.wantsFare) return T.askRoute[lang];
    // Otherwise fall through: normalized English loanwords let the
    // generic router below handle airport/cancel/vehicles questions.
  }

  // 1. Greeting — only when the message IS a greeting (never hijack
  // "hey, is airport pickup available?").
  if (/^(hi|hello|hey|good\s*(morning|afternoon|evening)|namaste|vanakkam)[!.]*$/i.test(lower) && lower.length < 30) {
    return "Hey there! 👋 Welcome to **GenZRides**. I can help you with fares, airport pickups, routes, vehicles, and bookings. What would you like to know?";
  }

  // 2. Live tracking — where is my driver / cab right now.
  // Skips problem reports ("problem with my ride") for the support branch.
  const hasProblemWords = /\b(report|complaint|problem|issue)\b/i.test(lower);
  if (!hasProblemWords && /\bwhere('s| is)? (my|the) (driver|cab|car|ride)\b|where.*\bdriver\b|\bdriver\b.*\b(where|location|on the way|arrived|reached|coming|nearby|late|delayed)\b|\btrack\b.*\b(cab|ride|trip|driver|booking)\b|is my driver|has .* arrived|\b(eta|live location|live tracking)\b|(pickup|drop).*(location|address|where)/i.test(lower)) {
    if (!userId) return "Please **log in** to track your ride — live driver location appears on the **Current Ride** page once a driver accepts.";
    try {
      const active = await getActiveBooking(userId);
      if (!active) {
        const result = await getMyBookings(userId, { page: 1, limit: 1 });
        const last = result?.bookings?.[0];
        if (!last) return "You don't have any bookings yet. Ready to book your first ride? 🚗";
        return `No active ride right now. Your last trip (**#${String(last._id).slice(-6).toUpperCase()}**) is *${last.bookingStatus}*. Details live under **Ride History**.`;
      }
      const drv = active.driver?.user;
      const status = active.bookingStatus || "Pending";
      const driverLine = drv?.name
        ? `🚗 Driver: **${drv.name}**${drv.phone ? ` (${drv.phone})` : ""}`
        : "🚗 Driver: assigning — you'll be notified the moment one accepts.";
      const pickupLine = active.pickup?.address ? `📍 Pickup: ${active.pickup.address}` : "";
      return `**Live status: ${status}**\n\n${driverLine}\n${pickupLine}\n\nOpen **Current Ride** to watch the cab move on the map in real time.`;
    } catch {
      return "I couldn't fetch your ride right now. Please try again.";
    }
  }

  // 3. Booking status, driver details, history (not problem reports)
  if (!hasProblemWords && /\bstatus\b.*booking|booking.*\bstatus\b|waiting for|who.*driver|driver.*(name|phone|number|contact|details|info)|my (driver|ride|trip)|previous|past (booking|ride|trip)|last (trip|ride|booking)|history|completed.*(detail|invoice|receipt|bill)|show.*booking/i.test(lower)) {
    if (!userId) return "Please **log in** to view bookings. As a guest you can still book and get fares — history, tracking and invoices need an account.";
    try {
      const active = await getActiveBooking(userId);
      if (active) {
        const drv = active.driver?.user;
        const driverLine = drv?.name
          ? `Driver: **${drv.name}**${drv.phone ? ` (${drv.phone})` : ""}`
          : "Driver: assigning — you'll be notified on accept.";
        return `**Booking #${String(active._id).slice(-6).toUpperCase()}** — *${active.bookingStatus}*\n${active.pickup?.address || ""} → ${active.drop?.address || ""}\n${driverLine}\nFare: ₹${active.finalFare || active.estimatedFare || "N/A"}${active.paymentStatus ? ` (${active.paymentStatus})` : ""}\n\nFull details under **My Bookings**.`;
      }
      const result = await getMyBookings(userId, { page: 1, limit: 5 });
      const bookings = result?.bookings || [];
      if (bookings.length === 0) return "You don't have any bookings yet. Ready to book your first ride? 🚗";
      const lines = bookings.map((b) => {
        const status = b.bookingStatus || "Unknown";
        const pickup = b.pickup?.address || "N/A";
        const drop = b.drop?.address || "N/A";
        return `• **#${String(b._id).slice(-6).toUpperCase()}** — ${pickup} → ${drop}\n  Status: ${status} | ₹${b.finalFare || b.estimatedFare || "N/A"}`;
      });
      return `**Your Recent Bookings:**\n\n${lines.join("\n\n")}\n\nReceipts and full history live under **Ride History**.`;
    } catch {
      return "I couldn't fetch your bookings right now. Please try again.";
    }
  }

  // 3. Cancellation & refunds (mirrors the Information page policy)
  if (/\b(cancel|cancellation|refund)\b/i.test(lower)) {
    return "**Cancellation Policy:**\n• **Free cancellation** any time before the ride starts — cancel from My Bookings\n• Started trips pay only for the distance covered\n• If a **driver cancels**, you are reassigned on priority and notified instantly\n• Online-payment refunds reach the source in **5–7 working days**\n• Cancelling after the driver arrives at pickup: **₹300**";
  }

  // 4. Airport pickup & drop (fare questions with a route fall through
  // to the fare engine below instead of getting generic info)
  if (/\b(airport|flight|terminal|maa|blr|cjb|trz|ixm)\b|meet\s*-?\s*greet/i.test(lower) && !(fareWords && locs)) {
    return "**✈️ Yes — airport pickup & drop are available 24×7** at 5 airports:\n• **Chennai (MAA)** • **Bangalore (BLR)** • **Coimbatore (CJB)** • **Trichy (TRZ)** • **Madurai (IXM)**\n\n• **Flight tracking** — we adjust for delays automatically\n• **45 min free waiting** on pickups\n• **Meet & greet** name-board on request\n• SUVs/MUVs for heavy luggage\n\nJust book with your flight number on the **Book Ride** page.";
  }

  // 5. Payment problems (failed / deducted / charged-but-incomplete) —
  // checked BEFORE generic methods so "my payment failed" troubleshoots.
  if (/payment failed|failed.*payment|charg(ed|es).*(but|without|not)|deduct|money.*(gone|deduct|taken)|paid.*(not|failed)|transaction (failed|failure)|refund.*(not|pending|delay|status)/i.test(lower)) {
    return "**Payment trouble? Here's what happens:**\n• A **failed** online payment is auto-voided by your bank — nothing is deducted\n• **Deducted but booking unconfirmed?** It auto-refunds to source in **5–7 working days**\n• Check the final status on the **Payments** page first\n• Still stuck? Call **+91 93428 30199** with your booking ID and payment reference";
  }

  // 6. Payment methods (pay after arrival included)
  if (/\b(pay|payment|upi|card|cash|invoice|bill|razorpay|online payment)\b/i.test(lower)) {
    return "**Payment Options:**\n• 💵 **Cash** — yes, pay the driver directly **after you reach**\n• 💳 **Online** — pay via Razorpay (UPI, cards, net banking) before or after the trip\n\nAll online payments are secured with industry-standard encryption.";
  }

  // 7. Report a problem (ride issues, lost items, overcharging)
  if (/\breport\b|complaint|problem|issue|bad (ride|driver|trip|experience)|driver.*(rude|rash|drunk|late|unprofessional|misbehav)|wrong.*(fare|charge|amount|bill)|overcharg|scam|lost.*(phone|bag|belonging|item|luggage)|left.*(in|inside).*(cab|car|taxi)/i.test(lower)) {
    return "**Sorry about that — let's fix it:**\n• 📞 Call **+91 93428 30199** (24×7) with your **booking ID**\n• 📧 Or write to **support@genzrides.com**\n• Lost something in the cab? Share the booking ID — the team traces it with the driver right away\n• Fare dispute? Keep the invoice from **Ride History** handy";
  }

  // 6. Contact / human support
  if (/\b(contact|support|phone|number|call (us|me)?|human|agent|email|address|office|timing|working hours|helpline|complaint|help me|talk to)\b/i.test(lower)) {
    return "**Reach us 24×7:**\n• 📞 Call: **+91 93428 30199**\n• 📧 Email: **support@genzrides.com**\n• 📍 1/86 Ambalakara Street, Nehru Play Ground, Vengaimandalam, Trichy 621005\n\nOur support team replies within minutes.";
  }

  // 8. Real fare estimate — needs both places (computed, never guessed)
  if (fareWords && locs) {
    try {
      const { text } = await computeFareReply(locs.from, locs.to, { markCheapest: true });
      return text;
    } catch (err) {
      return err?.message || `I couldn't calculate the fare right now. Please try again.`;
    }
  }

  // 9. "Book a cab from A to B" — fare plus a direct booking path
  if (locs && /\b(book|reserve|need.*(cab|car|taxi)|want.*(cab|car|taxi))\b/i.test(lower)) {
    try {
      const { text } = await computeFareReply(locs.from, locs.to, { markCheapest: true });
      return `${text}\n\nReady? Continue on the **Book Ride** page — no login needed, pickup any future date and time.`;
    } catch (err) {
      return err?.message || `I couldn't calculate the fare right now. Please try again.`;
    }
  }

  // 10. Scheduled / later rides
  if (/\bschedul|book.*later|later.*book|tomorrow|day after|in advance|advance booking|pre.book|\b\d{1,2}\s*(am|pm)\b|next week|tonight|this evening/i.test(lower)) {
    return "**Yes — schedule any ride in advance:**\n• Pick any **future date and time** while booking (works as guest too)\n• Recommended for **airport transfers** and early-morning trips\n• Free cancellation any time **before the ride starts**\n\nTell me your route and I'll estimate the fare for it.";
  }

  // 12. Extra charges (bata, night, waiting, toll) — matches Fare Notes
  if (/\b(bata|night|waiting|toll|permit|extra (charge|cost|fee)|hidden|minimum billing|km\/day|allowance)\b/i.test(lower)) {
    return "**Fare extras, upfront — no hidden charges:**\n• One-way bills minimum **130 km/day**; round-trip **250 km/day** (300 for Bengaluru)\n• Driver bata **₹400/day** (₹600/day on one-way trips running over 400 km)\n• One-way waiting: **first 30 min free**, then ₹2.5/min\n• Toll + interstate permit at **actuals**\n• Small night allowance may apply **10 PM–6 AM**, always shown before you confirm";
  }

  // 13. Cheapest cab — computed when a route is known, ranked live otherwise
  if (/\bcheapest\b|lowest (fare|price|cost)|\bbudget\b|economical|best value|which.*(cheap|affordable)/i.test(lower)) {
    try {
      const vehicles = await getVehicles();
      if (!vehicles || vehicles.length === 0) return "I couldn't fetch vehicle data right now. Please try again shortly.";
      if (locs) {
        const { text } = await computeFareReply(locs.from, locs.to, { markCheapest: true });
        return text;
      }
      const ranked = [...vehicles]
        .filter((v) => v.oneWayPerKm != null)
        .sort((a, b) => a.oneWayPerKm - b.oneWayPerKm);
      if (!ranked.length) return "I couldn't compare fares right now. Tell me your route and I'll price every cab.";
      const lines = ranked.map(
        (v, i) => `${i === 0 ? "• **" : "• "}${v.name}${i === 0 ? "** ← cheapest per km" : ""} — ₹${v.oneWayPerKm}/km one-way (${v.seats} seats)`
      );
      return `**Cheapest first (per-km one-way rate):**\n${lines.join("\n")}\n\nGive me your route for exact totals on each.`;
    } catch (err) {
      return err?.message || "I couldn't compare fares right now. Please try again.";
    }
  }

  // 14. How the fare is calculated
  if (/how.*(fare|price).*calculat|(fare|price).*(work|structure|breakup|bifurcat|formula|components|split)/i.test(lower)) {
    return "**How your fare is built:**\n• **Base fare** for the cab type\n• **+ distance charge** — (trip km − included base km) × per-km rate\n• **+ driver bata** ₹400/day (₹600/day on one-way runs over 400 km)\n• **+ extras** — waiting after 30 free min, toll/permit at actuals, night allowance 10 PM–6 AM\n• Round trips bill both legs with a 250 km/day minimum (300 for Bengaluru)\n\nYou always see the full breakup **before** confirming — no surprises.";
  }

  // 15. Seat fit — "6-seater", "5 people with luggage" (live fleet data).
  // Before the generic fleet branch so fit questions recommend, not list.
  if (/(\d+)\s*-?\s*seater|seats?.*(for|need|with)|people with|luggage|spacious|family.*(car|cab|taxi)/i.test(lower)) {
    try {
      const vehicles = await getVehicles();
      if (!vehicles || vehicles.length === 0) return "I couldn't fetch vehicle data right now. Please try again shortly.";
      const needMatch = lower.match(/(\d+)\s*-?\s*seater|(\d+)\s+people/);
      const need = needMatch ? parseInt(needMatch[1] || needMatch[2], 10) : 0;
      const fits = need > 0 ? vehicles.filter((v) => (v.seats || 0) >= need) : [...vehicles].sort((a, b) => (b.seats || 0) - (a.seats || 0));
      if (!fits.length) return `No cab in our fleet seats ${need}. The largest available is **${[...vehicles].sort((a, b) => (b.seats || 0) - (a.seats || 0))[0].name}** (${[...vehicles].sort((a, b) => (b.seats || 0) - (a.seats || 0))[0].seats} seats). For bigger groups, book two cabs or call **+91 93428 30199**.`;
      const lines = fits.map((v) => `• **${v.name}** — ${v.seats} seats${v.luggage ? `, luggage for ~${v.luggage}` : ""}, AC: ${v.isAC ? "Yes" : "No"}`);
      const head = need > 0 ? `**Cabs fitting ${need}+ people:**` : "**Our roomiest cabs:**";
      return `${head}\n${lines.join("\n")}\n\nTell me your route and I'll price them for you.`;
    } catch {
      return "I couldn't fetch vehicle data right now. Please try again shortly.";
    }
  }

  // 15b. Guest booking — before the generic fleet branch so
  // "book a cab without an account" explains guest flow, not cars.
  if (/\bguest\b|without.*(account|signing|signup|login|register)|no account|no signup|sign.?up.*required/i.test(lower)) {
    return "**Yes — no account needed:**\n• Book as **guest** with just name + phone on the **Book Ride** page\n• Same cars, same live fares, same verified drivers\n• Create a free account later for **history, live tracking, wallet and invoices**\n\nWant a price first? Just tell me your route.";
  }

  // 16. Fleet — specific vehicle words only ("available" alone no longer hijacks)
  if (/\b(vehicle|car|cab|fleet|sedan|suv|innova|traveller|hatchback|etios|swift|dzire|crysta|tempo|muv|premium)\b/i.test(lower) && !fareWords) {
    try {
      const vehicles = await getVehicles();
      if (!vehicles || vehicles.length === 0) return "No vehicles are currently available. Please try again later.";
      const lines = vehicles.map((v) => `• **${v.name}** — ${v.seats} seats, AC: ${v.isAC ? "Yes" : "No"}\n  One-way: ₹${v.oneWayBaseFare} base + ₹${v.oneWayPerKm}/km | Round-trip: ₹${v.roundTripBaseFare} base + ₹${v.roundTripPerKm}/km`);
      return `**Our Fleet:**\n\n${lines.join("\n\n")}\n\nWant a fare estimate? Just tell me your route!`;
    } catch {
      return "I couldn't fetch vehicle data right now. Please try again shortly.";
    }
  }

  if (/\b(route|distance|km|kilometer|how far|eta|time|duration|between)\b/i.test(lower)) {
    if (!locs) return "Please tell me the two places. For example:\n• \"Distance from Madurai to Chennai\"\n• \"How far is Trichy from Bangalore\"";
    try {
      const { route, fromLabel, toLabel } = await resolveRoute(locs.from, locs.to);
      return `**${fromLabel} → ${toLabel}**\n\n📏 Distance: **${route.distance} km**\n⏱ Duration: **~${route.duration} min**\n\nWant a fare estimate for this route? Just ask!`;
    } catch (err) {
      return err?.message || `I couldn't fetch route information right now. Please try again.`;
    }
  }

  // 18. Trip types / outstation info (before the fare-route prompt so
  // "does the fare change for round trips?" answers instead of asking)
  if (/\b(outstation|round[\s-]?trips?|one[\s-]?ways?|drop trip|multiday|long trip)\b/i.test(lower)) {
    return "**Trip types we run:**\n• **One-way** — city + outstation, minimum billing 130 km/day\n• **Round-trip** — out-and-back, minimum 250 km/day (300 for Bengaluru); yes, the total differs from one-way because both legs + bata are billed\n• **Airport Pickup / Drop** — flight-tracked, 45 min free waiting\n\nTell me your route and I'll estimate the exact fare.";
  }

  // 19. Fare words but no places found — ask for the route
  if (fareWords) {
    return "Please tell me your route. For example:\n• \"Fare from Madurai to Chennai\"\n• \"How much from Trichy to Bangalore\"";
  }

  if (/\b(book|ride|booking|reserve|schedule)\b/i.test(lower)) {
    return "**How to Book a Ride — no account needed:**\n1. Open **Book Ride** and enter pickup + drop (any future date/time for scheduled rides)\n2. Choose your car — live fares for one-way or round-trip\n3. Confirm as **guest** (name + phone only) or log in for history, tracking and invoices\n\nA verified driver accepts and you track them live under **Current Ride**.";
  }

  // 12. Thanks — only when that's all they said
  if (/^(thank(s| you)?|ok(ay)?|great|awesome|nice|cool|perfect)[!.]*$/i.test(lower)) {
    return "You're welcome! 😊 Is there anything else I can help you with?";
  }

  if (/\b(help|what can you|how to|guide|support)\b/i.test(lower)) {
    return "I'm the GenZRides AI assistant. I can help you with:\n\n• **Airport pickup** — \"Is airport pickup available?\"\n• **Fare estimates** — \"Fare from Madurai to Chennai\"\n• **Extra charges** — bata, night, waiting, toll\n• **Cancellation & refunds**\n• **My bookings** — ride history (login required)\n• **Contact support** — 24×7 helpline\n\nJust type your question!";
  }

  if (lang !== "en") return T.default[lang];

  return "I'm not sure how to help with that. Here are some things I can do:\n\n• **Airport** — \"Is airport pickup available?\"\n• **Fare** — \"Fare from Madurai to Chennai\"\n• **Vehicles** — \"What vehicles do you have?\"\n• **Bookings** — \"Show my bookings\"\n• **Support** — \"How do I contact support?\"";
}

/* ===========================================================
   Extract "from → to" places from free text. Strips leading
   command words ("calculate", "how much", ...) and leftover
   nouns ("fare", "price", "distance") so "calculate the fare
   chennai to madurai" yields chennai → madurai, not
   "calculate the fare chennai" → madurai.
=========================================================== */

function cleanPlace(s) {
  return (s || "")
    .replace(/\b(the\s+)?(fares?|prices?|costs?|charges?|rates?|tariffs?|estimates?|estimations?|distances?|durations?)\b/gi, "")
    // "6-seater", "4 people", "3 pax" are requirements, not places.
    .replace(/\b\d+\s*-?\s*(?:seaters?|seats?|people|persons|pax|passengers?)\b/gi, " ")
    .replace(/\b(cab|cabs|taxi|taxis|car|cars|vehicle|vehicles|ride|trip)\b/gi, " ")
    .replace(/^(?:(?:for|with|need|want|book|get|a|an)\s+)+/i, "")
    .replace(/[?.!,;:'"]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractLocations(message) {
  const text = String(message || "")
    .replace(/^(please\s+)?(can you\s+)?(tell me|give me|show me|get|calculate|calculating|estimate|estimating|what'?s|what is|how much( is)?( does it cost)?|how far( is)?)\b[\s,]*/i, "")
    .trim();
  const patterns = [
    /(?:from|between)\s+(.+?)\s+(?:to|and)\s+(.+)/i,
    /(.+?)\s+(?:to|and)\s+(.+)/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (!m) continue;
    let from = cleanPlace(m[1]);
    let to = cleanPlace(m[2]);
    // "How much for a 6-seater to Madurai from Trichy" parses destination
    // first; flip it so the origin is the side after "from".
    const reversed = /^(.+?)\s+from\s+(.+)$/i.exec(to);
    if (reversed) {
      to = cleanPlace(reversed[1]);
      from = cleanPlace(reversed[2]) || from;
    }
    if (from && to) return { from, to };
  }
  return null;
}
