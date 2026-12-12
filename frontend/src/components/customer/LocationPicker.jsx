import { useState, useCallback, useEffect, useRef } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Navigation,
  ArrowUpDown,
  Home,
  Building2,
  Clock,
  Plus,
  X,
  Plane,
  Loader2,
  Crosshair,
} from "lucide-react";
import { guestAPI } from "../../services/endpoints";
import { buildPlaceDisplayName } from "../../utils/locationFormat";

// Place search/detail via the public guest endpoints (identical response
// shapes to the authenticated ones). They work with or without a JWT, so
// logged-out guests get the same search instead of a 401.
const placeAPI = {
  autocomplete: (params) => guestAPI.autocomplete(params),
  getPlaceDetails: (params) => guestAPI.placeDetails(params),
};

const SAVED_PLACES_KEY = "rideSavedPlaces";
const RECENT_SEARCHES_KEY = "rideRecentSearches";
const MAX_RECENT = 5;
const DEBOUNCE_MS = 300;

const CHENNAI_AIRPORT = {
  name: "Chennai International Airport",
  formatted_address:
    "Chennai International Airport (MAA), Meenambakkam, Chennai, Tamil Nadu 600027",
  lat: 12.9941,
  lng: 80.1709,
  place_id: "ChIJL-fhCilU4joRwQlbRwzqDPs",
};

function loadSavedPlaces() {
  try {
    const raw = localStorage.getItem(SAVED_PLACES_KEY);
    return raw ? JSON.parse(raw) : { home: null, work: null };
  } catch {
    return { home: null, work: null };
  }
}

function saveSavedPlaces(places) {
  try {
    localStorage.setItem(SAVED_PLACES_KEY, JSON.stringify(places));
  } catch {
    /* quota exceeded */
  }
}

function loadRecentSearches() {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecentSearches(searches) {
  try {
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(searches));
  } catch {
    /* quota exceeded */
  }
}

function addRecentSearch(search) {
  const existing = loadRecentSearches();
  const filtered = existing.filter(
    (s) =>
      s.place_id !== search.place_id &&
      s.formatted_address !== search.formatted_address
  );
  const updated = [search, ...filtered].slice(0, MAX_RECENT);
  saveRecentSearches(updated);
  return updated;
}

export default function LocationPicker({
  pickupAddress,
  dropAddress,
  pickupCoords = null,
  dropCoords = null,
  onPickupSelect,
  onDropSelect,
  onSelectCurrentLocation,
  onSetOnMap,
}) {
  const [activeField, setActiveField] = useState(null);
  const [pickupInputValue, setPickupInputValue] = useState("");
  const [dropInputValue, setDropInputValue] = useState("");
  const [predictions, setPredictions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [savedPlaces, setSavedPlaces] = useState(loadSavedPlaces);
  const [recentSearches, setRecentSearches] = useState(loadRecentSearches);
  const [activeSavedPlaceEdit, setActiveSavedPlaceEdit] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const searchTimerRef = useRef(null);
  const dropdownRef = useRef(null);
  const pickupInputRef = useRef(null);
  const dropInputRef = useRef(null);

  useEffect(() => {
    setSavedPlaces(loadSavedPlaces());
    setRecentSearches(loadRecentSearches());
  }, []);

  // Sync input values with external address props — only when the external address actually changes, not on every focus blur.
  const prevPickupRef = useRef(pickupAddress);
  const prevDropRef = useRef(dropAddress);
  useEffect(() => {
    if (prevPickupRef.current !== pickupAddress) {
      prevPickupRef.current = pickupAddress;
      if (!activeField || activeField !== "pickup") {
        setPickupInputValue(pickupAddress || "");
      }
    }
  }, [pickupAddress, activeField]);
  useEffect(() => {
    if (prevDropRef.current !== dropAddress) {
      prevDropRef.current = dropAddress;
      if (!activeField || activeField !== "drop") {
        setDropInputValue(dropAddress || "");
      }
    }
  }, [dropAddress, activeField]);

  // Focus input when field becomes active + ensure dropdown visible above keyboard
  useEffect(() => {
    if (activeField === "pickup" && pickupInputRef.current) {
      setTimeout(() => {
        pickupInputRef.current?.focus();
        dropdownRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 80);
    }
    if (activeField === "drop" && dropInputRef.current) {
      setTimeout(() => {
        dropInputRef.current?.focus();
        dropdownRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 80);
    }
  }, [activeField]);

  // Close dropdown on outside click — use click (not touchstart) so scrolling the page doesn't close it on mobile
  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        closeDropdown();
      }
    };
    if (activeField) {
      // delay adding click listener so the opening click doesn't immediately close
      const t = setTimeout(() => document.addEventListener("click", handleOutside), 0);
      return () => {
        clearTimeout(t);
        document.removeEventListener("click", handleOutside);
      };
    }
  }, [activeField]); // eslint-disable-line react-hooks/exhaustive-deps

  const closeDropdown = useCallback(() => {
    setActiveField(null);
    setPredictions([]);
    setSearching(false);
    setActiveSavedPlaceEdit(null);
  }, []);

  const handlePickupFocus = useCallback(() => {
    setActiveField("pickup");
    // keep typed text if user already typed, otherwise show current address for editing
    setPickupInputValue((prev) => (prev && activeField === "pickup" ? prev : pickupAddress || ""));
    setPredictions([]);
  }, [pickupAddress, activeField]);

  const handleDropFocus = useCallback(() => {
    setActiveField("drop");
    setDropInputValue((prev) => (prev && activeField === "drop" ? prev : dropAddress || ""));
    setPredictions([]);
  }, [dropAddress, activeField]);

  const handlePickupChange = useCallback((value) => {
    setPickupInputValue(value);

    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);

    if (!value || value.trim().length < 2) {
      setPredictions([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    searchTimerRef.current = setTimeout(async () => {
      try {
        const { data } = await placeAPI.autocomplete({ input: value.trim() });
        if (data.success && data.data) {
          setPredictions(data.data);
        }
      } catch {
        setPredictions([]);
      } finally {
        setSearching(false);
      }
    }, DEBOUNCE_MS);
  }, []);

  const handleDropChange = useCallback((value) => {
    setDropInputValue(value);

    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);

    if (!value || value.trim().length < 2) {
      setPredictions([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    searchTimerRef.current = setTimeout(async () => {
      try {
        const { data } = await placeAPI.autocomplete({ input: value.trim() });
        if (data.success && data.data) {
          setPredictions(data.data);
        }
      } catch {
        setPredictions([]);
      } finally {
        setSearching(false);
      }
    }, DEBOUNCE_MS);
  }, []);

  const handleSelectPrediction = useCallback(
    async (prediction) => {
      setSearching(true);
      try {
        const { data } = await placeAPI.getPlaceDetails({
          placeId: prediction.placeId,
        });
        if (data.success && data.data) {
          const place = {
            place_id: data.data.placeId,
            name: data.data.name,
            formatted_address: buildPlaceDisplayName({
              name: data.data.name,
              formattedAddress: data.data.formattedAddress,
              fallback: prediction.text,
            }),
            lat: data.data.lat,
            lng: data.data.lng,
          };
          setRecentSearches(addRecentSearch(place));
          if (activeField === "pickup") {
            onPickupSelect(place);
          } else {
            onDropSelect(place);
          }
          closeDropdown();
        }
      } catch {
        const place = {
          place_id: prediction.placeId,
          name: prediction.text,
          formatted_address: prediction.text,
          lat: null,
          lng: null,
        };
        if (activeField === "pickup") {
          onPickupSelect(place);
        } else {
          onDropSelect(place);
        }
        closeDropdown();
      } finally {
        setSearching(false);
      }
    },
    [activeField, onPickupSelect, onDropSelect, closeDropdown]
  );

  const handleSelectSavedPlace = useCallback(
    (type) => {
      const place = savedPlaces[type];
      if (!place) return;
      if (activeField === "pickup") {
        onPickupSelect(place);
      } else if (activeField === "drop") {
        onDropSelect(place);
      } else {
        // No field focused — auto-assign to first empty field
        if (!pickupAddress) {
          onPickupSelect(place);
        } else {
          onDropSelect(place);
        }
      }
      closeDropdown();
    },
    [savedPlaces, activeField, pickupAddress, onPickupSelect, onDropSelect, closeDropdown]
  );

  const handleSelectAirport = useCallback(() => {
    setRecentSearches(addRecentSearch(CHENNAI_AIRPORT));
    if (activeField === "pickup") {
      onPickupSelect(CHENNAI_AIRPORT);
    } else {
      onDropSelect(CHENNAI_AIRPORT);
    }
    closeDropdown();
  }, [activeField, onPickupSelect, onDropSelect, closeDropdown]);

  const handleSelectRecent = useCallback(
    (search) => {
      if (activeField === "pickup") {
        onPickupSelect(search);
      } else {
        onDropSelect(search);
      }
      closeDropdown();
    },
    [activeField, onPickupSelect, onDropSelect, closeDropdown]
  );

  const handleCurrentLocation = useCallback(() => {
    setLocationLoading(true);
    onSelectCurrentLocation();
    closeDropdown();
    setTimeout(() => setLocationLoading(false), 5000);
  }, [onSelectCurrentLocation, closeDropdown]);

  const handleSetOnMap = useCallback(() => {
    onSetOnMap(activeField);
    closeDropdown();
  }, [activeField, onSetOnMap, closeDropdown]);

  const handleSwap = useCallback(() => {
    // Swap full places (names + coordinates) so map markers/labels stay in sync
    const currentPickup = {
      formatted_address: pickupAddress,
      lat: pickupCoords?.lat ?? null,
      lng: pickupCoords?.lng ?? null,
      place_id: "",
    };
    const currentDrop = {
      formatted_address: dropAddress,
      lat: dropCoords?.lat ?? null,
      lng: dropCoords?.lng ?? null,
      place_id: "",
    };
    onPickupSelect(currentDrop);
    onDropSelect(currentPickup);
  }, [pickupAddress, dropAddress, pickupCoords, dropCoords, onPickupSelect, onDropSelect]);

  const handleEditSavedPlace = useCallback(
    (type) => {
      setActiveSavedPlaceEdit(type);
    },
    []
  );

  const handleSaveSavedPlace = useCallback(
    (type, place) => {
      const updated = { ...savedPlaces, [type]: place };
      setSavedPlaces(updated);
      saveSavedPlaces(updated);
      setActiveSavedPlaceEdit(null);
    },
    [savedPlaces]
  );

  const handleRemoveSavedPlace = useCallback(
    (type) => {
      const updated = { ...savedPlaces, [type]: null };
      setSavedPlaces(updated);
      saveSavedPlaces(updated);
      setActiveSavedPlaceEdit(null);
    },
    [savedPlaces]
  );

  const handleClearRecent = useCallback(() => {
    saveRecentSearches([]);
    setRecentSearches([]);
  }, []);

  const hasPickup = !!pickupAddress;
  const hasDrop = !!dropAddress;
  const isPickupActive = activeField === "pickup";
  const isDropActive = activeField === "drop";
  const showDropdown = activeField !== null;

  return (
    <div className="w-full max-w-full min-w-0 relative" ref={dropdownRef}>
      {/* Location Inputs Card */}
      <div className="overflow-visible rounded-[8px] border border-ed-rule bg-ed-canvas">
        <header className="flex items-center justify-between gap-2 border-b border-ed-rule px-4 py-2.5">
          <h2 className="font-editorial text-[15px] font-bold tracking-[-0.01em] text-ed-ink">
            Route
          </h2>
          <span className="font-editorial-mono text-[10px] uppercase tracking-[0.16em] text-ed-ink-soft/40">
            01
          </span>
        </header>

        <div className="p-4">
          <div className="relative flex items-start gap-3 min-w-0">
            {/* Stop markers */}
            <div className="flex flex-col items-center pt-5 gap-1">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-emerald-300 bg-emerald-50 font-editorial-mono text-[9px] font-bold text-emerald-800">
                A
              </span>
              <span className="h-9 w-px bg-ed-rule" />
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-red-300 bg-red-50 font-editorial-mono text-[9px] font-bold text-red-700">
                B
              </span>
            </div>

            <div className="flex-1 min-w-0 flex flex-col gap-3">
              {/* Pickup Input - IS the search field */}
              <div className="relative">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.16em] text-ed-ink-soft/60">
                  Pickup
                </label>
                <input
                  ref={pickupInputRef}
                  type="text"
                  placeholder="Pickup location"
                  value={isPickupActive ? pickupInputValue : pickupAddress}
                  onChange={(e) => handlePickupChange(e.target.value)}
                  onFocus={handlePickupFocus}
                  onPointerDown={handlePickupFocus}
                  autoComplete="off"
                  inputMode="text"
                  className={`w-full min-w-0 rounded-[6px] border px-3 py-2.5 text-[15px] font-medium outline-none transition-all duration-150 ${
                    isPickupActive
                      ? "border-ed-wine bg-ed-canvas text-ed-ink ring-2 ring-ed-wine/15 placeholder:text-ed-ink-soft/40"
                      : pickupAddress
                      ? "border-ed-rule bg-ed-parchment/40 text-ed-ink cursor-text"
                      : "border-ed-rule bg-ed-canvas text-ed-ink-soft hover:border-ed-ink/25 cursor-text placeholder:text-ed-ink-soft/40"
                  }`}
                />
                {isPickupActive && pickupInputValue && (
                  <button
                    type="button"
                    onClick={() => {
                      setPickupInputValue("");
                      setPredictions([]);
                      pickupInputRef.current?.focus();
                    }}
                    className="absolute bottom-2 right-2 grid h-7 w-7 place-items-center rounded-full text-ed-ink-soft/60 hover:bg-ed-parchment hover:text-ed-ink transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
                {isPickupActive && (
                  <AnimatePresence>
                    <Motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.14 }}
                      className="absolute left-0 right-0 top-full mt-2 z-50 max-h-[45dvh] overflow-y-auto overflow-x-hidden overscroll-contain rounded-[8px] border border-ed-rule bg-ed-canvas shadow-2xl sm:max-h-[50vh]"
                    >
                      {pickupInputValue && pickupInputValue.length >= 2 ? (
                        <div className="py-1">
                          {searching ? (
                            <div className="flex items-center justify-center py-6"><Loader2 size={20} className="text-ed-wine animate-spin" /></div>
                          ) : predictions.length === 0 ? (
                            <div className="px-4 py-6 text-center"><p className="text-[13px] text-ed-ink-soft/60">No results found.</p></div>
                          ) : (
                            predictions.map((p) => (
                              <button key={p.placeId} type="button" onClick={() => handleSelectPrediction(p)} className="flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors hover:bg-ed-parchment">
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ed-rule bg-ed-parchment"><MapPin size={15} className="text-ed-wine" /></span>
                                <p className="text-[13px] font-medium text-ed-ink truncate">{p.text}</p>
                              </button>
                            ))
                          )}
                        </div>
                      ) : (
                        <div className="py-1">
                          <button type="button" onClick={handleCurrentLocation} disabled={locationLoading} className="flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors hover:bg-ed-parchment">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ed-rule bg-ed-parchment">{locationLoading ? <Loader2 size={16} className="text-ed-wine animate-spin" /> : <Navigation size={16} className="text-ed-wine" />}</span>
                            <p className="text-[13px] font-medium text-ed-ink">Use current location</p>
                          </button>
                          <button type="button" onClick={handleSetOnMap} className="flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors hover:bg-ed-parchment">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ed-rule bg-ed-parchment"><Crosshair size={16} className="text-ed-wine" /></span>
                            <p className="text-[13px] font-medium text-ed-ink">Set pickup on map</p>
                          </button>
                          <div className="border-t border-ed-rule py-1">
                            <div className="px-4 py-1.5"><h3 className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ed-ink-soft/60">Saved places</h3></div>
                            <SavedPlaceButton type="home" icon={<Home size={17} className="text-ed-wine" />} place={savedPlaces.home} onSelect={() => handleSelectSavedPlace("home")} onEdit={() => handleEditSavedPlace("home")} onRemove={() => handleRemoveSavedPlace("home")} onSave={handleSaveSavedPlace} isEditing={activeSavedPlaceEdit === "home"} onStartEdit={() => setActiveSavedPlaceEdit("home")} onCancelEdit={() => setActiveSavedPlaceEdit(null)} />
                            <SavedPlaceButton type="work" icon={<Building2 size={17} className="text-ed-wine" />} place={savedPlaces.work} onSelect={() => handleSelectSavedPlace("work")} onEdit={() => handleEditSavedPlace("work")} onRemove={() => handleRemoveSavedPlace("work")} onSave={handleSaveSavedPlace} isEditing={activeSavedPlaceEdit === "work"} onStartEdit={() => setActiveSavedPlaceEdit("work")} onCancelEdit={() => setActiveSavedPlaceEdit(null)} />
                          </div>
                          {recentSearches.length > 0 && (
                            <div className="border-t border-ed-rule py-1">
                              <div className="px-4 py-1.5 flex items-center justify-between"><h3 className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ed-ink-soft/60">Recent searches</h3><button type="button" onClick={handleClearRecent} className="text-[11px] text-ed-ink-soft/60 hover:text-ed-wine transition-colors">Clear all</button></div>
                              {recentSearches.map((s,i)=>(
                                <button key={(s.place_id||s.formatted_address)+i} type="button" onClick={()=>handleSelectRecent(s)} className="flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors hover:bg-ed-parchment">
                                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ed-rule bg-ed-parchment"><Clock size={15} className="text-ed-ink-soft/60" /></span>
                                  <div className="flex-1 min-w-0"><p className="text-[13px] font-medium text-ed-ink truncate">{s.name||s.formatted_address}</p><p className="text-[11px] text-ed-ink-soft/60 truncate">{s.formatted_address}</p></div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </Motion.div>
                  </AnimatePresence>
                )}
              </div>

              {/* Drop Input - IS the search field */}
              <div className="relative">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.16em] text-ed-ink-soft/60">
                  Drop
                </label>
                <input
                  ref={dropInputRef}
                  type="text"
                  placeholder="Where to?"
                  value={isDropActive ? dropInputValue : dropAddress}
                  onChange={(e) => handleDropChange(e.target.value)}
                  onFocus={handleDropFocus}
                  onPointerDown={handleDropFocus}
                  autoComplete="off"
                  inputMode="text"
                  className={`w-full min-w-0 rounded-[6px] border px-3 py-2.5 text-[15px] font-medium outline-none transition-all duration-150 ${
                    isDropActive
                      ? "border-ed-wine bg-ed-canvas text-ed-ink ring-2 ring-ed-wine/15 placeholder:text-ed-ink-soft/40"
                      : dropAddress
                      ? "border-ed-rule bg-ed-parchment/40 text-ed-ink cursor-text"
                      : "border-ed-rule bg-ed-canvas text-ed-ink-soft hover:border-ed-ink/25 cursor-text placeholder:text-ed-ink-soft/40"
                  }`}
                />
                {isDropActive && dropInputValue && (
                  <button
                    type="button"
                    onClick={() => {
                      setDropInputValue("");
                      setPredictions([]);
                      dropInputRef.current?.focus();
                    }}
                    className="absolute bottom-2 right-2 grid h-7 w-7 place-items-center rounded-full text-ed-ink-soft/60 hover:bg-ed-parchment hover:text-ed-ink transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
                {isDropActive && (
                  <AnimatePresence>
                    <Motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.14 }}
                      className="absolute left-0 right-0 top-full mt-2 z-50 max-h-[45dvh] overflow-y-auto overflow-x-hidden overscroll-contain rounded-[8px] border border-ed-rule bg-ed-canvas shadow-2xl sm:max-h-[50vh]"
                    >
                      {dropInputValue && dropInputValue.length >= 2 ? (
                        <div className="py-1">
                          {searching ? (
                            <div className="flex items-center justify-center py-6"><Loader2 size={20} className="text-ed-wine animate-spin" /></div>
                          ) : predictions.length === 0 ? (
                            <div className="px-4 py-6 text-center"><p className="text-[13px] text-ed-ink-soft/60">No results found.</p></div>
                          ) : (
                            predictions.map((p) => (
                              <button key={p.placeId} type="button" onClick={() => handleSelectPrediction(p)} className="flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors hover:bg-ed-parchment">
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ed-rule bg-ed-parchment"><MapPin size={15} className="text-ed-wine" /></span>
                                <p className="text-[13px] font-medium text-ed-ink truncate">{p.text}</p>
                              </button>
                            ))
                          )}
                        </div>
                      ) : (
                        <div className="py-1">
                          <button type="button" onClick={handleSelectAirport} className="flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors hover:bg-ed-parchment">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ed-rule bg-ed-parchment"><Plane size={16} className="text-ed-wine" /></span>
                            <div className="flex-1 min-w-0"><p className="text-[13px] font-medium text-ed-ink">Chennai International Airport</p><p className="text-[11px] text-ed-ink-soft/60">MAA - Chennai</p></div>
                          </button>
                          <button type="button" onClick={handleSetOnMap} className="flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors hover:bg-ed-parchment">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ed-rule bg-ed-parchment"><Crosshair size={16} className="text-ed-wine" /></span>
                            <p className="text-[13px] font-medium text-ed-ink">Set drop-off on map</p>
                          </button>
                          <div className="border-t border-ed-rule py-1">
                            <div className="px-4 py-1.5"><h3 className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ed-ink-soft/60">Saved places</h3></div>
                            <SavedPlaceButton type="home" icon={<Home size={17} className="text-ed-wine" />} place={savedPlaces.home} onSelect={() => handleSelectSavedPlace("home")} onEdit={() => handleEditSavedPlace("home")} onRemove={() => handleRemoveSavedPlace("home")} onSave={handleSaveSavedPlace} isEditing={activeSavedPlaceEdit === "home"} onStartEdit={() => setActiveSavedPlaceEdit("home")} onCancelEdit={() => setActiveSavedPlaceEdit(null)} />
                            <SavedPlaceButton type="work" icon={<Building2 size={17} className="text-ed-wine" />} place={savedPlaces.work} onSelect={() => handleSelectSavedPlace("work")} onEdit={() => handleEditSavedPlace("work")} onRemove={() => handleRemoveSavedPlace("work")} onSave={handleSaveSavedPlace} isEditing={activeSavedPlaceEdit === "work"} onStartEdit={() => setActiveSavedPlaceEdit("work")} onCancelEdit={() => setActiveSavedPlaceEdit(null)} />
                          </div>
                          {recentSearches.length > 0 && (
                            <div className="border-t border-ed-rule py-1">
                              <div className="px-4 py-1.5 flex items-center justify-between"><h3 className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ed-ink-soft/60">Recent searches</h3><button type="button" onClick={handleClearRecent} className="text-[11px] text-ed-ink-soft/60 hover:text-ed-wine transition-colors">Clear all</button></div>
                              {recentSearches.map((s,i)=>(
                                <button key={(s.place_id||s.formatted_address)+i} type="button" onClick={()=>handleSelectRecent(s)} className="flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors hover:bg-ed-parchment">
                                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ed-rule bg-ed-parchment"><Clock size={15} className="text-ed-ink-soft/60" /></span>
                                  <div className="flex-1 min-w-0"><p className="text-[13px] font-medium text-ed-ink truncate">{s.name||s.formatted_address}</p><p className="text-[11px] text-ed-ink-soft/60 truncate">{s.formatted_address}</p></div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </Motion.div>
                  </AnimatePresence>
                )}
              </div>
            </div>

            {/* Swap Button */}
            {(hasPickup || hasDrop) && !showDropdown && (
              <button
                type="button"
                onClick={handleSwap}
                className="mt-5 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ed-rule bg-ed-canvas text-ed-ink-soft transition-colors hover:border-ed-wine/40 hover:text-ed-wine active:scale-95"
                title="Swap locations"
              >
                <ArrowUpDown size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SavedPlaceButton({
  type,
  icon,
  place,
  onSelect,
  onRemove,
  isEditing,
  onStartEdit,
  onCancelEdit,
  onSave,
}) {
  const [editValue, setEditValue] = useState("");
  const [editPredictions, setEditPredictions] = useState([]);
  const [editSearching, setEditSearching] = useState(false);
  const editTimerRef = useRef(null);

  useEffect(() => {
    if (isEditing) {
      setEditValue(place?.formatted_address || "");
      setEditPredictions([]);
    }
  }, [isEditing, place]);

  const handleEditChange = useCallback((value) => {
    setEditValue(value);
    if (editTimerRef.current) clearTimeout(editTimerRef.current);
    if (!value || value.trim().length < 2) {
      setEditPredictions([]);
      return;
    }
    setEditSearching(true);
    editTimerRef.current = setTimeout(async () => {
      try {
        const { data } = await placeAPI.autocomplete({ input: value.trim() });
        if (data.success && data.data) setEditPredictions(data.data);
      } catch { setEditPredictions([]); }
      finally { setEditSearching(false); }
    }, 300);
  }, []);

  const handleEditSelect = useCallback(async (prediction) => {
    setEditSearching(true);
    try {
      const { data } = await placeAPI.getPlaceDetails({ placeId: prediction.placeId });
      if (data.success && data.data) {
        onSave(type, {
          place_id: data.data.placeId,
          name: type === "home" ? "Home" : "Work",
          formatted_address: buildPlaceDisplayName({
            name: data.data.name,
            formattedAddress: data.data.formattedAddress,
            fallback: prediction.text,
          }),
          lat: data.data.lat,
          lng: data.data.lng,
        });
      }
    } catch {
      onSave(type, {
        place_id: prediction.placeId,
        name: type === "home" ? "Home" : "Work",
        formatted_address: prediction.text,
        lat: null,
        lng: null,
      });
    } finally { setEditSearching(false); }
  }, [type, onSave]);

  const handleEditSaveManual = useCallback(() => {
    const trimmed = editValue.trim();
    if (!trimmed) return;
    onSave(type, {
      place_id: place?.place_id || "",
      name: type === "home" ? "Home" : "Work",
      formatted_address: trimmed,
      lat: place?.lat || null,
      lng: place?.lng || null,
    });
  }, [type, editValue, place, onSave]);

  if (isEditing) {
    return (
      <div className="border-b border-ed-rule px-4 py-2.5 last:border-b-0">
        <p className="mb-1.5 text-[11px] font-semibold text-ed-ink-soft/70">
          {place ? "Edit" : "Add"} {type === "home" ? "Home" : "Work"} address
        </p>
        <div className="relative">
          <input
            type="text"
            value={editValue}
            onChange={(e) => handleEditChange(e.target.value)}
            placeholder={`Search ${type === "home" ? "home" : "work"} address...`}
            autoFocus
            className="w-full rounded-[6px] border border-ed-rule bg-ed-canvas px-3 py-2 text-[13px] text-ed-ink outline-none transition placeholder:text-ed-ink-soft/40 focus:border-ed-wine focus:ring-2 focus:ring-ed-wine/15"
          />
          {editSearching && (
            <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-ed-wine animate-spin" />
          )}
        </div>
        {editPredictions.length > 0 && (
          <div className="mt-1 max-h-[150px] overflow-y-auto rounded-[6px] border border-ed-rule bg-ed-canvas">
            {editPredictions.map((p) => (
              <button
                key={p.placeId}
                type="button"
                onClick={() => handleEditSelect(p)}
                className="flex w-full items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-ed-parchment"
              >
                <MapPin size={12} className="flex-shrink-0 text-ed-wine" />
                <span className="truncate text-[12px] text-ed-ink">{p.text}</span>
              </button>
            ))}
          </div>
        )}
        <div className="mt-2 flex gap-2">
          <button type="button" onClick={handleEditSaveManual} className="rounded-[4px] border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-100">Save</button>
          {place && <button type="button" onClick={onRemove} className="rounded-[4px] border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-semibold text-red-700 transition-colors hover:bg-red-100">Remove</button>}
          <button type="button" onClick={onCancelEdit} className="rounded-[4px] border border-ed-rule bg-ed-canvas px-3 py-1.5 text-[11px] font-semibold text-ed-ink-soft transition-colors hover:bg-ed-parchment">Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative group">
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); place ? onSelect() : onStartEdit(); }}
        className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors duration-100 hover:bg-ed-parchment"
      >
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-ed-rule bg-ed-parchment">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-ed-ink">
            {type === "home" ? "Home" : "Work"}
          </p>
          {place ? (
            <p className="truncate text-[11px] text-ed-ink-soft/60">
              {place.formatted_address}
            </p>
          ) : (
            <p className="text-[11px] text-ed-ink-soft/60">
              Add {type === "home" ? "Home" : "Work"}
            </p>
          )}
        </div>
        {place ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStartEdit();
            }}
            className="rounded-full px-2 py-1 text-[11px] font-semibold text-ed-ink-soft/70 transition-colors hover:bg-ed-canvas hover:text-ed-wine"
            title={`Edit ${type} address`}
          >
            Edit
          </button>
        ) : (
          <Plus size={16} className="text-ed-ink-soft/60" />
        )}
      </button>
    </div>
  );
}
