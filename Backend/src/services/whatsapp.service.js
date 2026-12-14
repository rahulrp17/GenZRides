import axios from "axios";
import Vehicle from "../models/Vehicle.js";
import WhatsappLog from "../models/WhatsappLog.js";

const GRAPH_API_VERSION = "v21.0";
const REQUEST_TIMEOUT = 10000;

export const getConfig = () => ({
  token: process.env.WHATSAPP_TOKEN || "",
  phoneNumberId: (process.env.WHATSAPP_PHONE_NUMBER_ID || "").trim(),
  businessNumber: (process.env.WHATSAPP_BUSINESS_NUMBER || "").trim(),
  templateName: (process.env.WHATSAPP_TEMPLATE_NAME || "booking_alert_actions").trim(),
  templateLang: (process.env.WHATSAPP_TEMPLATE_LANG || "en").trim(),
  // Base URL for the "View Booking" deep link (admin details page).
  frontendUrl: (process.env.FRONTEND_URL || process.env.CLIENT_URL || "")
    .trim()
    .replace(/\/+$/, ""),
});

// Meta requires full international format (digits only, e.g. 919342830199).
// A bare 10-digit Indian mobile is the common misconfiguration —
// normalize it instead of letting every alert fail.
export const normalizeRecipient = (raw) => {
  const digits = String(raw || "").replace(/\D/g, "");
  if (/^[6-9]\d{9}$/.test(digits)) return `91${digits}`;
  return digits;
};

// Safe for logs: never prints the full number or the token.
export const maskPhone = (digits) => {
  const d = String(digits || "");
  if (d.length < 4) return "***";
  return `${d.slice(0, 2)}***${d.slice(-2)}`;
};

// Extract only the useful Meta error fields — never headers/auth.
const sanitizeMetaError = (err) => {
  const data = err?.response?.data;
  return {
    httpStatus: err?.response?.status || null,
    code: data?.error?.code ?? null,
    subcode: data?.error?.error_subcode ?? null,
    type: data?.error?.type || null,
    message: data?.error?.message || err?.message || "Unknown WhatsApp error",
  };
};

// One-line structured form for WhatsappLog so a failed booking alert can
// be diagnosed from the DB alone (code/subcode pinpoint template,
// permission, and dev-mode/test-number blocks — the plain message does not).
const formatMetaError = (safe) =>
  `Meta error http=${safe.httpStatus ?? "?"} code=${safe.code ?? "?"} subcode=${safe.subcode ?? "?"} type=${safe.type || "?"}: ${safe.message}`;

// Injectable transport (default: Meta Cloud API). Tests inject a fake
// sender which receives the full Meta payload and returns
// { sent, messageId } or throws.
const metaPost = async (phoneNumberId, token, payload) => {
  const { data } = await axios.post(
    `https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`,
    payload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      timeout: REQUEST_TIMEOUT,
    }
  );

  return { sent: true, messageId: data?.messages?.[0]?.id || null };
};

export const sendTextMessage = async (
  to,
  text,
  sender = null,
  config = getConfig()
) => {
  const { token, phoneNumberId } = config;

  if (!token || !phoneNumberId) {
    return { sent: false, skipped: "whatsapp-not-configured" };
  }

  const payload = {
    messaging_product: "whatsapp",
    to,
    type: "text",
    text: { body: text },
  };

  if (sender) {
    return sender(payload);
  }

  return metaPost(phoneNumberId, token, payload);
};

// Approved template send for business-initiated alerts (works with no
// open 24h window). `params` maps to {{1}}..{{n}} in template body order.
// `buttons` appends button components after the body — used for the URL
// button's dynamic suffix (e.g. the booking id for "View Booking"):
// [{ type: "button", sub_type: "url", index: "2",
//    parameters: [{ type: "text", text: "<suffix>" }] }]
// Quick-reply buttons need no payload (defined in the template itself);
// their taps arrive on the webhook as button/interactive messages.
export const sendTemplateMessage = async (
  to,
  params,
  sender = null,
  config = getConfig(),
  template = null,
  buttons = null
) => {
  const { token, phoneNumberId } = config;
  const tpl = template || {
    name: config.templateName,
    language: config.templateLang,
  };

  if (!token || !phoneNumberId || !tpl?.name) {
    return { sent: false, skipped: "whatsapp-not-configured" };
  }

  const payload = {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: tpl.name,
      language: { code: tpl.language || "en" },
      components: [
        {
          type: "body",
          parameters: (params || []).map((p) => ({
            type: "text",
            text: String(p ?? ""),
          })),
        },
        ...(Array.isArray(buttons) ? buttons : []),
      ],
    },
  };

  if (sender) {
    return sender(payload);
  }

  return metaPost(phoneNumberId, token, payload);
};

const getBookingAlertFields = async (booking) => {
  const customer = booking.customer || {};
  let vehicleName = "N/A";
  try {
    if (booking.vehicleType) {
      const vehicleId =
        booking.vehicleType._id || booking.vehicleType;
      const vehicle = await Vehicle.findById(vehicleId).select("name").lean();
      if (vehicle?.name) vehicleName = vehicle.name;
    }
  } catch {
    // Vehicle lookup is best-effort; the alert must still go out.
  }

  const pickupTime = booking.pickupDateTime
    ? new Date(booking.pickupDateTime).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "N/A";

  return {
    ref: booking._id.toString().slice(-8).toUpperCase(),
    name: customer.name || "Guest",
    phone: customer.phone || "N/A",
    pickup: booking.pickup?.address || "N/A",
    drop: booking.drop?.address || "N/A",
    when: `${pickupTime} (${booking.tripType || "One Way"})`,
    vehicle: vehicleName,
    fare: String(booking.estimatedFare ?? 0),
    status: booking.bookingStatus || "Pending",
  };
};

const buildBookingAlert = async (booking) => {
  const f = await getBookingAlertFields(booking);

  // Invoice-style alert (mirrors the approved `booking_alert_actions`
  // template below). WhatsApp renders *bold* in both template and text
  // messages, so the fallback looks identical to the template. The trailing
  // commands let the admin act by reply when the template buttons are
  // unavailable (same commands the webhook understands).
  const lines = [
    "🧾 *New Booking Arrived* 🚨  ",
    "_____________________________________",
    ` *Booking ID:* #${f.ref}`,
    ` *Name:* ${f.name}`,
    ` *Phone:* ${f.phone}`,
    "____________________________",
    ` *Pickup:* ${f.pickup}`,
    ` *Drop:* ${f.drop}`,
    ` *When:* ${f.when}`,
    "____________________________",
    ` *Vehicle:* ${f.vehicle}`,
    ` *Est. Fare:* ₹${f.fare} (Cash)`,
    ` *Status:* ${f.status}`,
    "_____________________________________",
    "",
    `Reply *VERIFY ${f.ref}* to approve, *CANCEL ${f.ref}* to cancel.`,
  ];

  return lines.join("\n");
};

// Interactive booking-alert template — create EXACTLY this in the Meta
// dashboard (WhatsApp Manager → Message Templates → Create, category
// UTILITY, language EN) with name `booking_alert_actions`, then set
// WHATSAPP_TEMPLATE_NAME to match. Parameter order {{1}}..{{8}} must stay
// in sync with buildBookingTemplateParams below.
//
// HEADER (static text): 🚕 New Ride Booked!
// BODY: (same 8-param invoice layout as before — see dashboard copy in
// .env.example)
// FOOTER (static text): GenZRides • Tap an action below
// BUTTONS (URL type, Dynamic, in this order — each with its own {{1}}):
//   1. 🔍 View Booking    → <FRONTEND_URL>/admin/bookings/{{1}}
//   2. ✅ Verify & Approve → <FRONTEND_URL>/admin/bookings/{{1}}?action=verify
//   3. ❌ Cancel Booking   → <FRONTEND_URL>/admin/bookings/{{1}}?action=cancel
// (Quick replies were dropped: URL actions work through the admin login
// session with zero webhook dependence. The ?action= deep link is consumed
// by BookingDetailsPage — verify runs immediately, cancel opens the reason
// dialog.)
export const BOOKING_ALERT_ACTIONS_TEMPLATE = {
  name: "booking_alert_actions",
  category: "UTILITY",
  language: "en",
  header: "🚕 New Ride Booked!",
  footer: "GenZRides • Tap an action below",
};

// Back-compat alias (old name, body-only template).
export const PREMIUM_BOOKING_TEMPLATE = {
  name: "premium_booking_invoice",
  category: "UTILITY",
  language: "en",
  header: "🚕 New Ride Booked!",
  footer: "GenZRides • Instant Booking Alert",
};

// Must match the approved template body parameter order exactly:
// {{1}}=ref {{2}}=name {{3}}=phone {{4}}=pickup {{5}}=drop
// {{6}}=when {{7}}=vehicle {{8}}=fare
export const buildBookingTemplateParams = async (booking) => {
  const f = await getBookingAlertFields(booking);
  return [f.ref, f.name, f.phone, f.pickup, f.drop, f.when, f.vehicle, f.fare];
};

// URL-button components for the booking alert. Each URL button carries its
// own {{1}} variable in the dashboard (per-button numbering); the API
// addresses buttons by 0-based position. Recommended dashboard order:
//   0 = 🔍 View Booking   → <FRONTEND>/admin/bookings/{{1}}
//   1 = ✅ Verify & Approve → <FRONTEND>/admin/booking-action/verify/{{1}}
//   2 = ❌ Cancel Booking   → <FRONTEND>/admin/booking-action/cancel/{{1}}
// NOTE: Meta appends the variable DIRECTLY with no separator and it must
// be last — hence action-in-path (BookingActionRedirect forwards to the
// details ?action= form). Add {{1}} via the editor's Add-variable button;
// typed braces stay literal and break the link.
export const buildBookingActionButtons = (bookingId) => {
  const id = String(bookingId || "");
  return [0, 1, 2].map((index) => ({
    type: "button",
    sub_type: "url",
    index: String(index),
    parameters: [{ type: "text", text: id }],
  }));
};

// Back-compat single View button (old single-URL-button templates).
export const buildViewBookingButton = (bookingId) => ({
  type: "button",
  sub_type: "url",
  index: "2",
  parameters: [{ type: "text", text: String(bookingId || "") }],
});

// Returns true when this worker won the race and recorded the send.
// See email.service.js — delete stale `failed` first for old `unique:true` DBs.
const markAlertSent = async (bookingId, to) => {
  try {
    await WhatsappLog.deleteMany({ booking: bookingId, status: "failed" });
  } catch {}
  try {
    await WhatsappLog.create({
      booking: bookingId,
      to: to || "invalid",
      status: "sent",
    });
    return true;
  } catch (err) {
    if (err?.code === 11000) {
      return false;
    }
    throw err;
  }
};

const recordWhatsappFailure = async (bookingId, to, error) => {
  try {
    await WhatsappLog.findOneAndUpdate(
      { booking: bookingId, status: "failed" },
      { to: to || "invalid", status: "failed", error: error || "Unknown WhatsApp error" },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch {
    try {
      await WhatsappLog.create({ booking: bookingId, to: to || "invalid", status: "failed", error });
    } catch (err) {
      if (err?.code !== 11000) console.warn(`[whatsapp] failed to record failure for ${bookingId}: ${err.message}`);
    }
  }
};

/* ===========================================================
   ADMIN BOOKING ALERT (guest + logged-in bookings)
   - Credentials come from process.env only (never the frontend).
   - Template-first (works with no open window), text fallback.
   - Deduped per booking via WhatsappLog unique index.
   - NEVER throws: booking creation must succeed even if WhatsApp fails.
=========================================================== */

export const notifyAdminOfBooking = async (booking, sender = null) => {
  const ref = booking?._id?.toString().slice(-8).toUpperCase() || "unknown";
  try {
    if (!booking?._id) return { sent: false, skipped: "no-booking" };

    const existingSent = await WhatsappLog.findOne({
      booking: booking._id,
      status: "sent",
    }).lean();
    if (existingSent) {
      return { sent: false, skipped: "duplicate" };
    }

    const { token, phoneNumberId, businessNumber } = getConfig();
    const missing = [
      !token && "WHATSAPP_TOKEN",
      !phoneNumberId && "WHATSAPP_PHONE_NUMBER_ID",
      !businessNumber && "WHATSAPP_BUSINESS_NUMBER",
    ].filter(Boolean);
    if (missing.length > 0) {
      console.warn(
        `[whatsapp] booking ${ref}: skipped, missing env: ${missing.join(", ")}`
      );
      return { sent: false, skipped: "whatsapp-not-configured" };
    }

    const to = normalizeRecipient(businessNumber);
    if (!/^\d{11,15}$/.test(to)) {
      console.error(
        `[whatsapp] booking ${ref}: invalid admin number format (${maskPhone(to)}). ` +
          `Set WHATSAPP_BUSINESS_NUMBER to full international digits, e.g. 919342830199.`
      );
      await recordWhatsappFailure(booking._id, to || "invalid", "Invalid admin WhatsApp number format");
      return { sent: false, skipped: "send-failed" };
    }

    const { templateName, templateLang, frontendUrl } = getConfig();

    // Path 1: approved template (delivers with no open 24h window).
    // Button layouts differ across template versions (quick replies vs
    // URL buttons, one vs three), so we cascade: full 3-URL actions →
    // legacy single View URL → body only (the template's own static
    // buttons still render). First success wins; anything else falls
    // through to the text fallback below.
    const params = await buildBookingTemplateParams(booking);
    const attempts = frontendUrl
      ? [
          { label: "3-url-actions", buttons: buildBookingActionButtons(booking._id) },
          { label: "single-view-url", buttons: [buildViewBookingButton(booking._id)] },
          { label: "body-only", buttons: null },
        ]
      : [{ label: "body-only", buttons: null }];
    try {
      console.log(
        `[whatsapp] booking ${ref}: sending template '${templateName}' via ${GRAPH_API_VERSION}/${phoneNumberId} to ${maskPhone(to)}`
      );
      let result = null;
      let lastError = null;
      for (const attempt of attempts) {
        try {
          result = await sendTemplateMessage(to, params, sender, undefined, undefined, attempt.buttons);
          if (result?.skipped === "whatsapp-not-configured") {
            return { sent: false, skipped: "whatsapp-not-configured" };
          }
          console.log(
            `[whatsapp] booking ${ref}: template layout '${attempt.label}' accepted`
          );
          break;
        } catch (attemptErr) {
          lastError = attemptErr;
          console.warn(
            `[whatsapp] booking ${ref}: template layout '${attempt.label}' rejected, trying next:`,
            JSON.stringify(sanitizeMetaError(attemptErr))
          );
          result = null;
        }
      }
      if (!result) throw lastError || new Error("template send failed");
      await markAlertSent(booking._id, to);
      console.log(
        `[whatsapp] booking ${ref}: template sent to ${maskPhone(to)} (id=${result?.messageId || "n/a"})`
      );
      return { sent: true, via: "template", messageId: result?.messageId || null };
    } catch (err) {
      const safe = sanitizeMetaError(err);
      console.warn(
        `[whatsapp] booking ${ref}: template send failed, falling back to text:`,
        JSON.stringify(safe)
      );
      // Common cause: unverified test sender number / app in dev mode, or
      // the template name/language not matching an approved template.
      // (Meta dashboard → WhatsApp → API Setup / Message Templates.)
    }

    // Path 2: free-form text fallback (delivers inside an open 24h window).
    const text = await buildBookingAlert(booking);

    let result;
    try {
      console.log(
        `[whatsapp] booking ${ref}: sending text via ${GRAPH_API_VERSION}/${phoneNumberId} to ${maskPhone(to)}`
      );
      result = await sendTextMessage(to, text, sender);
    } catch (err) {
      const safe = sanitizeMetaError(err);
      console.error(
        `[whatsapp] booking ${ref}: Meta API error`,
        JSON.stringify(safe)
      );
      await recordWhatsappFailure(booking._id, to || "invalid", formatMetaError(safe));
      return { sent: false, skipped: "send-failed", detail: safe };
    }

    if (result?.skipped === "whatsapp-not-configured") {
      return { sent: false, skipped: "whatsapp-not-configured" };
    }

    // Unique index swallows races: a duplicate insert means another
    // worker already sent this alert.
    const logged = await markAlertSent(booking._id, to);
    if (!logged) {
      return { sent: false, skipped: "duplicate" };
    }

    console.log(
      `[whatsapp] booking ${ref}: text sent to ${maskPhone(to)} (id=${result?.messageId || "n/a"})`
    );
    return { sent: true, via: "text", messageId: result?.messageId || null };
  } catch (err) {
    console.error(`[whatsapp] booking ${ref}: unexpected error:`, err.message);
    return { sent: false, skipped: "error" };
  }
};
