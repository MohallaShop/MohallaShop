// ─── Pure English Location & Geocoding Service ──────────────────────────────
export const DEFAULT_ENGLISH_ADDRESS = "Mahavirpura, Morena, Madhya Pradesh 476001";
// Mapping dictionary for common Hindi/Devanagari place names to clean English
const HINDI_TO_ENGLISH_MAP = {
    मुरैना: "Morena",
    ग्वालियर: "Gwalior",
    "मध्य प्रदेश": "Madhya Pradesh",
    मध्यप्रदेश: "Madhya Pradesh",
    भारत: "India",
    सदर: "Sadar",
    बाज़ार: "Bazaar",
    बाजार: "Bazaar",
    महावीरपुरा: "Mahavirpura",
    स्टेशन: "Station",
    रोड: "Road",
    कॉलोनी: "Colony",
    गांधी: "Gandhi",
    सिविल: "Civil",
    लाइंस: "Lines",
    जीवाजी: "Jiwaji",
    गंज: "Ganj",
    नैनागढ़: "Nainagarh",
    आगरा: "Agra",
    धौलपुर: "Dholpur",
    भिंड: "Bhind",
    श्योपुर: "Sheopur",
    चंबल: "Chambal",
    नगर: "Nagar",
    इंद्रा: "Indira",
    चौक: "Chowk",
    गली: "Gali",
    तहसील: "Tehsil",
    जिला: "District",
    ग्राम: "Village",
    वार्ड: "Ward",
    मंडल: "Mandal",
    थाना: "Thana",
    चौराहा: "Crossing",
};
/**
 * Clean any string to ensure NO Hindi/Devanagari characters remain.
 * Replaces known names with their English counterparts and strips orphan Devanagari.
 */
export function cleanEnglishAddress(text) {
    if (!text)
        return "";
    let cleaned = text;
    // Replace all known Hindi words
    for (const [hindi, english] of Object.entries(HINDI_TO_ENGLISH_MAP)) {
        cleaned = cleaned.split(hindi).join(english);
    }
    // Remove any remaining Devanagari characters (\u0900-\u097F)
    cleaned = cleaned.replace(/[\u0900-\u097F]+/g, "").trim();
    // Remove Google plus codes (e.g., GX5W+8VQ or 7JVW+XX)
    cleaned = cleaned.replace(/\b[2-9CFGHJMPQRVWX]{4,8}\+[2-9CFGHJMPQRVWX]{2,4}\b/gi, "").trim();
    // Clean up punctuation artifacts (e.g., duplicate commas or leading/trailing commas)
    cleaned = cleaned
        .replace(/,\s*,+/g, ",")
        .replace(/^[\s,]+|[\s,]+$/g, "")
        .replace(/\s{2,}/g, " ");
    // If cleaning stripped almost everything, return empty so next provider or clean component is used
    if (cleaned.length < 3) {
        return "";
    }
    return cleaned;
}
/**
 * Check if the text looks like raw coordinates rather than a human-readable address.
 */
export function isRawCoordinate(text) {
    if (!text)
        return true;
    return (/[0-9]+\.[0-9]+°?\s*[NSEW]/i.test(text) ||
        /GPS Location/i.test(text) ||
        /Location \(/i.test(text) ||
        /^[0-9.,\s°NSEW+-]+$/i.test(text));
}
/**
 * Multi-source reverse geocoding guaranteeing 100% English address output.
 * Resolves to the most accurate human-readable locality, street, or area.
 * NEVER displays latitude or longitude coordinates to the user.
 */
export async function reverseGeocodeToEnglish(lat, lon, accuracy) {
    try {
        const detailed = await getDetailedLocationFromCoords(lat, lon, accuracy);
        if (detailed && detailed.title && !isRawCoordinate(detailed.title)) {
            return detailed.title;
        }
        if (detailed && detailed.area && !isRawCoordinate(detailed.area)) {
            return detailed.city ? `${detailed.area}, ${detailed.city}` : detailed.area;
        }
        if (detailed && detailed.city && !isRawCoordinate(detailed.city)) {
            return detailed.state ? `${detailed.city}, ${detailed.state}` : detailed.city;
        }
    }
    catch (err) {
        console.warn("Reverse geocode error:", err);
    }
    throw new Error("Could not resolve a readable address for this location.");
}
export function getCurrentDevicePosition() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
        return Promise.reject(new Error("This browser does not support device location."));
    }
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0,
        });
    });
}
export function getGeolocationErrorMessage(error) {
    if (typeof error === "object" && error !== null && "code" in error) {
        switch (Number(error.code)) {
            case 1:
                return "Location permission was denied. Allow location access in your browser settings, or search for your address.";
            case 2:
                return "Your device could not determine its location. Search for your address or move the map pin.";
            case 3:
                return "Location detection timed out. Try again or search for your address.";
        }
    }
    return error instanceof Error ? error.message : "Could not detect your location.";
}
export const POPULAR_LOCALITIES = [
    {
        title: "Periyal Road, Singhal Basti",
        subtitle: "Near Public Food Shelter, Duttpura, Morena - 476001",
        area: "Singhal Basti",
        street: "Periyal Road",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.5083,
        lon: 77.9968,
        mapLink: "https://www.google.com/maps?q=26.5083,77.9968",
    },
    {
        title: "Tranch Road, Duttpura",
        subtitle: "Near Rathor Dharmshala, Morena - 476001",
        area: "Duttpura",
        street: "Tranch Road",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.5065,
        lon: 77.9955,
        mapLink: "https://www.google.com/maps?q=26.5065,77.9955",
    },
    {
        title: "Nainagarh Road, Bank Colony",
        subtitle: "Morena, Madhya Pradesh - 476001",
        area: "Bank Colony",
        street: "Nainagarh Road",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.508,
        lon: 77.985,
        mapLink: "https://www.google.com/maps?q=26.5080,77.9850",
    },
    {
        title: "Mahavirpura, Main Market",
        subtitle: "Central Market Gali, Morena - 476001",
        area: "Mahavirpura",
        street: "Main Market Gali",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.4985,
        lon: 77.9922,
        mapLink: "https://www.google.com/maps?q=26.4985,77.9922",
    },
    {
        title: "Station Road, Sadar Bazaar",
        subtitle: "Near Railway Station, Morena - 476001",
        area: "Sadar Bazaar",
        street: "Railway Station Road",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.4947,
        lon: 77.994,
        mapLink: "https://www.google.com/maps?q=26.4947,77.9940",
    },
    {
        title: "Civil Lines, Collectorate Road",
        subtitle: "Opposite District Court, Morena - 476001",
        area: "Civil Lines",
        street: "Collectorate Road",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.502,
        lon: 77.989,
        mapLink: "https://www.google.com/maps?q=26.5020,77.9890",
    },
    {
        title: "Jiwaji Ganj, Bada Bazaar",
        subtitle: "Old Market Area, Morena - 476001",
        area: "Jiwaji Ganj",
        street: "Bazaar Road",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.496,
        lon: 77.996,
        mapLink: "https://www.google.com/maps?q=26.4960,77.9960",
    },
    {
        title: "Gandhi Colony, Bus Stand Road",
        subtitle: "Behind Bus Stand, Morena - 476001",
        area: "Gandhi Colony",
        street: "Gandhi Marg",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.491,
        lon: 77.991,
        mapLink: "https://www.google.com/maps?q=26.4910,77.9910",
    },
    {
        title: "Duttpura, Hanuman Gali",
        subtitle: "Near Hanuman Mandir, Morena - 476001",
        area: "Duttpura",
        street: "Hanuman Mandir Gali",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.499,
        lon: 77.9965,
        mapLink: "https://www.google.com/maps?q=26.4990,77.9965",
    },
    {
        title: "Sanjay Colony, Stadium Road",
        subtitle: "Near Sports Ground, Morena - 476001",
        area: "Sanjay Colony",
        street: "Stadium Road",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.493,
        lon: 77.988,
        mapLink: "https://www.google.com/maps?q=26.4930,77.9880",
    },
    {
        title: "Krishna Nagar, Teachers Colony",
        subtitle: "Morena, Madhya Pradesh - 476001",
        area: "Krishna Nagar",
        street: "Krishna Nagar Main Road",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.505,
        lon: 77.994,
        mapLink: "https://www.google.com/maps?q=26.5050,77.9940",
    },
    {
        title: "Gopal Pura, Subhash Nagar",
        subtitle: "Morena, Madhya Pradesh - 476001",
        area: "Gopal Pura",
        street: "Subhash Marg",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.495,
        lon: 77.989,
        mapLink: "https://www.google.com/maps?q=26.4950,77.9890",
    },
    {
        title: "Prem Nagar, AB Road Link",
        subtitle: "Near Highway, Morena - 476001",
        area: "Prem Nagar",
        street: "AB Road Link",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.492,
        lon: 77.995,
        mapLink: "https://www.google.com/maps?q=26.4920,77.9950",
    },
    {
        title: "Purani Chhavani, Gwalior Road",
        subtitle: "NH-44 Bypass, Morena - 476001",
        area: "Purani Chhavani",
        street: "Gwalior Road",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.475,
        lon: 78.005,
        mapLink: "https://www.google.com/maps?q=26.4750,78.0050",
    },
    {
        title: "Jora Road, Highway Circle",
        subtitle: "State Highway Cross, Morena - 476001",
        area: "Jora Road",
        street: "State Highway",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        lat: 26.485,
        lon: 77.975,
        mapLink: "https://www.google.com/maps?q=26.4850,77.9750",
    },
];
/**
 * Autocomplete search for address localities.
 * Returns local matches instantly, falling back to Nominatim for custom areas.
 */
export async function searchAddressSuggestions(query, signal) {
    const q = query.trim();
    if (q.length < 3)
        return [];
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const abortSearch = () => controller.abort();
    signal?.addEventListener("abort", abortSearch, { once: true });
    try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&countrycodes=in&limit=6&accept-language=en&q=${encodeURIComponent(q)}`, {
            headers: { "Accept-Language": "en-US,en;q=1.0" },
            signal: controller.signal,
        });
        if (!res.ok)
            throw new Error("Location search is temporarily unavailable.");
        const results = await res.json();
        return results.flatMap((result) => {
            const address = result.address || {};
            const lat = Number(result.lat);
            const lon = Number(result.lon);
            if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lon) || Math.abs(lon) > 180) {
                return [];
            }
            const area = cleanEnglishAddress(address.neighbourhood ||
                address.suburb ||
                address.quarter ||
                address.residential ||
                address.village ||
                address.hamlet ||
                "");
            const street = cleanEnglishAddress([address.house_number, address.road].filter(Boolean).join(" "));
            const city = cleanEnglishAddress(address.city ||
                address.town ||
                address.municipality ||
                address.state_district ||
                address.county ||
                "");
            const state = cleanEnglishAddress(address.state || "");
            const pincode = address.postcode || "";
            const title = area || street || cleanEnglishAddress(result.name || result.display_name.split(",")[0]);
            const subtitle = cleanEnglishAddress([street, city, state, pincode].filter(Boolean).join(", "));
            return [{
                    title,
                    subtitle,
                    area,
                    street,
                    city,
                    state,
                    pincode,
                    lat,
                    lon,
                    mapLink: `https://www.google.com/maps?q=${lat},${lon}`,
                    houseNumber: address.house_number,
                    subLocality: cleanEnglishAddress(address.city_district || address.suburb || ""),
                    district: cleanEnglishAddress(address.county || address.state_district || ""),
                    country: cleanEnglishAddress(address.country || ""),
                    fullAddress: cleanEnglishAddress(result.display_name),
                }];
        });
    }
    finally {
        clearTimeout(timeout);
        signal?.removeEventListener("abort", abortSearch);
    }
}
/**
 * Helper to find the closest known neighborhood / locality
 * in Morena based on coordinates.
 */
export function findNearestLocality(lat, lon) {
    let nearest = POPULAR_LOCALITIES[0];
    let minDiff = Infinity;
    for (const loc of POPULAR_LOCALITIES) {
        if (loc.lat && loc.lon) {
            const diff = Math.hypot(loc.lat - lat, loc.lon - lon);
            if (diff < minDiff) {
                minDiff = diff;
                nearest = loc;
            }
        }
    }
    return nearest;
}
/**
 * Reverse geocode lat/lon coordinates into structured LocationSuggestion
 * guaranteeing human-readable Gali, Road, and Mohalla names instead of "Detected Location" or raw coordinates.
 */
/**
 * Multi-provider reverse geocoding with full address component analysis.
 * Prioritizes:
 * 1. Google Maps Geocoding API (if VITE_GOOGLE_MAPS_API_KEY is configured)
 * 2. ArcGIS World Geocoding Service (full address components, global, high precision)
 * 3. OpenStreetMap Nominatim (zoom 18) & Photon
 * 4. BigDataCloud Client API
 *
 * NEVER hardcodes Morena, Dattpura, or Periyar Road when GPS is in another city/location.
 */
// In-memory coordinate cache to avoid redundant geocoding network calls (~11m precision)
const geocodeCache = new Map();
/**
 * Score a Google Geocoding result by precision and specificity:
 * Prefer ROOFTOP / PREMISE over APPROXIMATE, and specific POI/premise/address over broad areas.
 */
function scoreGoogleResult(res) {
    let score = 0;
    const locationType = res.geometry?.location_type || "";
    if (locationType === "ROOFTOP")
        score += 50;
    else if (locationType === "RANGE_INTERPOLATED")
        score += 30;
    else if (locationType === "GEOMETRIC_CENTER")
        score += 20;
    else if (locationType === "APPROXIMATE")
        score += 10;
    const types = res.types || [];
    if (types.includes("premise"))
        score += 45;
    if (types.includes("subpremise"))
        score += 40;
    if (types.includes("point_of_interest") || types.includes("establishment"))
        score += 40;
    if (types.includes("street_address"))
        score += 35;
    if (types.includes("route"))
        score += 25;
    if (types.includes("neighborhood") || types.includes("sublocality_level_1"))
        score += 20;
    if (types.includes("sublocality") || types.includes("sublocality_level_2"))
        score += 15;
    if (types.includes("locality"))
        score += 10;
    const componentTypes = (res.address_components || []).flatMap((c) => c.types || []);
    if (componentTypes.includes("premise") || componentTypes.includes("point_of_interest"))
        score += 20;
    if (componentTypes.includes("route"))
        score += 15;
    if (componentTypes.includes("street_number"))
        score += 10;
    if (componentTypes.includes("neighborhood") || componentTypes.includes("sublocality_level_1") || componentTypes.includes("sublocality"))
        score += 10;
    if (types.length === 1 && types[0] === "plus_code")
        score -= 50;
    if (types.includes("country"))
        score -= 30;
    if (types.includes("administrative_area_level_1"))
        score -= 20;
    return score;
}
export async function getDetailedLocationFromCoords(lat, lon, accuracy) {
    const cacheKey = `${lat.toFixed(4)},${lon.toFixed(4)}`;
    const cached = geocodeCache.get(cacheKey);
    if (cached) {
        return cached;
    }
    const mapLink = `https://www.google.com/maps?q=${lat},${lon}`;
    let premise = "";
    let pointOfInterest = "";
    let subpremise = "";
    let streetNumber = "";
    let route = "";
    let neighborhood = "";
    let sublocality = "";
    let locality = "";
    let postalTown = "";
    let district = "";
    let state = "";
    let pincode = "";
    let country = "";
    let landmark = "";
    // 1. Google Maps Geocoding API (if VITE_GOOGLE_MAPS_API_KEY is configured)
    const googleApiKey = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY;
    if (googleApiKey) {
        try {
            const gController = new AbortController();
            const gTimeout = setTimeout(() => gController.abort(), 3500);
            const gRes = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=${googleApiKey}`, { signal: gController.signal })
                .then((r) => (r.ok ? r.json() : null))
                .catch(() => null)
                .finally(() => clearTimeout(gTimeout));
            if (gRes && gRes.results && gRes.results.length > 0) {
                // Step 7: Rank results by specificity & location_type (ROOFTOP > RANGE_INTERPOLATED > APPROXIMATE)
                const sorted = [...gRes.results].sort((a, b) => scoreGoogleResult(b) - scoreGoogleResult(a));
                const best = sorted[0];
                for (const c of best.address_components || []) {
                    const t = c.types || [];
                    const name = cleanEnglishAddress(c.long_name);
                    if (!name)
                        continue;
                    if (t.includes("street_number") && !streetNumber)
                        streetNumber = name;
                    else if (t.includes("route") && !route)
                        route = name;
                    else if (t.includes("premise") && !premise)
                        premise = name;
                    else if (t.includes("subpremise") && !subpremise)
                        subpremise = name;
                    else if ((t.includes("point_of_interest") || t.includes("establishment")) && !pointOfInterest)
                        pointOfInterest = name;
                    else if (t.includes("neighborhood") && !neighborhood)
                        neighborhood = name;
                    else if (t.includes("sublocality_level_1") && !sublocality)
                        sublocality = name;
                    else if ((t.includes("sublocality") || t.includes("sublocality_level_2") || t.includes("sublocality_level_3")) && !sublocality)
                        sublocality = name;
                    else if (t.includes("locality") && !locality)
                        locality = name;
                    else if (t.includes("postal_town") && !postalTown)
                        postalTown = name;
                    else if (t.includes("administrative_area_level_2") && !district)
                        district = name;
                    else if (t.includes("administrative_area_level_1") && !state)
                        state = name;
                    else if (t.includes("postal_code") && !pincode)
                        pincode = name;
                    else if (t.includes("country") && !country)
                        country = name;
                }
            }
        }
        catch { }
    }
    // 2. ArcGIS World Geocoding Service (Global high-detail provider)
    if (!route && !premise && !neighborhood && !sublocality) {
        try {
            const arcController = new AbortController();
            const arcTimeout = setTimeout(() => arcController.abort(), 2800);
            const arcRes = await fetch(`https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=${lon},${lat}&f=json`, { signal: arcController.signal })
                .then((r) => (r.ok ? r.json() : null))
                .catch(() => null)
                .finally(() => clearTimeout(arcTimeout));
            if (arcRes && arcRes.address) {
                const a = arcRes.address;
                if (!streetNumber && a.AddNum) {
                    streetNumber = cleanEnglishAddress(a.AddNum);
                }
                let parsedRoad = cleanEnglishAddress(a.Address || a.ShortLabel || "");
                // CRITICAL BUG FIX: If Address already includes the house number, strip it from route to avoid "20/649 20/649" duplication!
                if (streetNumber && parsedRoad.toLowerCase().startsWith(streetNumber.toLowerCase())) {
                    parsedRoad = parsedRoad.slice(streetNumber.length).trim();
                }
                if (!route && parsedRoad && !/unnamed/i.test(parsedRoad)) {
                    route = parsedRoad;
                }
                if (!neighborhood && a.Neighborhood) {
                    neighborhood = cleanEnglishAddress(a.Neighborhood);
                }
                // If Addr_type is "PointAddress" or "StreetAddress", District is a genuine sublocality
                if (!sublocality && (a.District || a.Block || a.Sector) && a.Addr_type !== "Locality") {
                    sublocality = cleanEnglishAddress(a.District || a.Block || a.Sector);
                }
                if (!district && a.Subregion) {
                    district = cleanEnglishAddress(a.Subregion);
                }
                if (!locality && a.City) {
                    locality = cleanEnglishAddress(a.City);
                }
                else if (!locality && a.Subregion) {
                    locality = cleanEnglishAddress(a.Subregion);
                }
                if (!state && a.Region) {
                    state = cleanEnglishAddress(a.Region);
                }
                if (!pincode && a.Postal && a.Postal.length >= 6) {
                    pincode = a.Postal.slice(0, 6);
                }
                if (!country && a.CntryName) {
                    country = cleanEnglishAddress(a.CntryName);
                }
                if (!landmark && a.PlaceName && a.PlaceName !== parsedRoad) {
                    landmark = cleanEnglishAddress(a.PlaceName);
                }
                else if (!landmark && a.ShortLabel && a.ShortLabel !== parsedRoad) {
                    landmark = cleanEnglishAddress(a.ShortLabel);
                }
            }
        }
        catch { }
    }
    // 3. OpenStreetMap Nominatim (High detail for village/neighborhood/amenities like Turari / ITM)
    if (!premise || !route || !neighborhood || !sublocality) {
        try {
            const nomController = new AbortController();
            const nomTimeout = setTimeout(() => nomController.abort(), 2500);
            const nomRes = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1&zoom=18&accept-language=en`, {
                headers: {
                    "Accept-Language": "en-US,en;q=1.0",
                    "User-Agent": "MohallShop-App/1.0",
                },
                signal: nomController.signal,
            })
                .then((r) => (r.ok ? r.json() : null))
                .catch(() => null)
                .finally(() => clearTimeout(nomTimeout));
            if (nomRes && nomRes.address) {
                const a = nomRes.address;
                if (!streetNumber && (a.house_number || a.building)) {
                    streetNumber = cleanEnglishAddress(a.house_number || a.building);
                }
                const parsedRoad = cleanEnglishAddress(a.road || a.pedestrian || a.street || a.residential || a.path || "");
                if (!route && parsedRoad && !/unnamed/i.test(parsedRoad)) {
                    route = parsedRoad;
                }
                // Specifically detect village / city_district (e.g. Turari in Gwalior)
                const parsedVillageOrArea = cleanEnglishAddress(a.village ||
                    a.city_district ||
                    a.neighbourhood ||
                    a.suburb ||
                    a.quarter ||
                    a.residential ||
                    a.commercial ||
                    a.industrial ||
                    a.hamlet ||
                    "");
                if (parsedVillageOrArea) {
                    if (!neighborhood)
                        neighborhood = parsedVillageOrArea;
                    else if (!sublocality)
                        sublocality = parsedVillageOrArea;
                }
                if (!district && (a.county || a.state_district)) {
                    district = cleanEnglishAddress(a.county || a.state_district);
                }
                if (!locality && (a.city || a.town || a.municipality)) {
                    locality = cleanEnglishAddress(a.city || a.town || a.municipality);
                }
                if (!state && a.state) {
                    state = cleanEnglishAddress(a.state);
                }
                if (!pincode && a.postcode) {
                    pincode = a.postcode;
                }
                if (!country && a.country) {
                    country = cleanEnglishAddress(a.country);
                }
                const parsedPoi = cleanEnglishAddress(a.amenity || a.building || a.university || a.college || a.place || "");
                if (parsedPoi && !premise && !pointOfInterest) {
                    pointOfInterest = parsedPoi;
                }
            }
        }
        catch { }
    }
    // 4. BigDataCloud English client fallback
    if (!locality || (!neighborhood && !sublocality)) {
        try {
            const bdcController = new AbortController();
            const bdcTimeout = setTimeout(() => bdcController.abort(), 2000);
            const bdcRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`, { signal: bdcController.signal })
                .then((r) => (r.ok ? r.json() : null))
                .catch(() => null)
                .finally(() => clearTimeout(bdcTimeout));
            if (bdcRes) {
                if (!sublocality && bdcRes.locality) {
                    sublocality = cleanEnglishAddress(bdcRes.locality);
                }
                if (!locality && bdcRes.city)
                    locality = cleanEnglishAddress(bdcRes.city);
                if (!state && bdcRes.principalSubdivision)
                    state = cleanEnglishAddress(bdcRes.principalSubdivision);
                if (!pincode && bdcRes.postcode)
                    pincode = bdcRes.postcode;
                if (!country && bdcRes.countryName)
                    country = cleanEnglishAddress(bdcRes.countryName);
            }
        }
        catch { }
    }
    // Step 10: If GPS accuracy is poor (> 100m), do NOT manufacture a specific house number
    const effectiveStreetNumber = (accuracy && accuracy > 100) ? "" : streetNumber;
    // Step 6: Combine house and route cleanly without duplicate tokens
    const streetPart = combineHouseAndRoute(effectiveStreetNumber, route);
    // Step 5: Prioritize address components
    // 1. premise / point_of_interest
    // 2. subpremise
    // 3. street number + route
    // 4. neighborhood
    // 5. sublocality / area
    // 6. locality / city
    // 7. state
    // 8. postal code
    let primary = "";
    if (premise || pointOfInterest) {
        const poi = premise || pointOfInterest;
        primary = subpremise ? `${subpremise}, ${poi}` : poi;
    }
    else if (streetPart) {
        primary = subpremise ? `${subpremise}, ${streetPart}` : streetPart;
    }
    else if (subpremise) {
        primary = subpremise;
    }
    const areaPart = neighborhood || sublocality || "";
    const cityPart = locality || postalTown || district || "";
    let title = "";
    if (primary && areaPart) {
        title = cleanDuplicateAddressText(`${primary}, ${areaPart}`);
    }
    else if (primary && cityPart) {
        title = cleanDuplicateAddressText(`${primary}, ${cityPart}`);
    }
    else if (areaPart && cityPart) {
        title = cleanDuplicateAddressText(`${areaPart}, ${cityPart}`);
    }
    else if (primary) {
        title = cleanDuplicateAddressText(primary);
    }
    else if (areaPart) {
        title = cleanDuplicateAddressText(areaPart);
    }
    else if (cityPart) {
        title = state ? `${cityPart}, ${state}` : cityPart;
    }
    else {
        title = "Select Location";
    }
    const subtitleParts = [cityPart, state, pincode].filter(Boolean);
    let subtitle = subtitleParts.join(", ");
    if (landmark && landmark !== primary && landmark !== areaPart) {
        subtitle = `Near ${landmark}${subtitleParts.length > 0 ? ", " + subtitleParts.join(", ") : ""}`;
    }
    subtitle = cleanDuplicateAddressText(subtitle) || "Selected doorstep location";
    // Full address for order delivery snapshot
    const fullAddressParts = [
        effectiveStreetNumber,
        route,
        primary && primary !== streetPart ? primary : null,
        areaPart && areaPart !== primary ? areaPart : null,
        landmark && landmark !== primary && landmark !== areaPart ? `Near ${landmark}` : null,
        cityPart,
        district && district !== cityPart && district !== areaPart ? district : null,
        state,
        pincode,
        country || "India",
    ].filter(Boolean);
    const fullAddress = cleanDuplicateAddressText(fullAddressParts.join(", "));
    if (!title || title === "Select Location" || !cityPart && !areaPart && !primary) {
        throw new Error("Could not resolve a readable address for this location.");
    }
    const result = {
        title,
        subtitle,
        area: areaPart || primary || cityPart,
        street: streetPart || areaPart || "",
        city: cityPart || "",
        state: state || "",
        pincode: pincode || "",
        lat,
        lon,
        mapLink,
        houseNumber: effectiveStreetNumber || undefined,
        subLocality: sublocality || undefined,
        district: district || undefined,
        country: country || undefined,
        landmark: landmark || undefined,
        fullAddress,
        accuracyMeters: accuracy,
    };
    geocodeCache.set(cacheKey, result);
    return result;
}
/**
 * Calculate Haversine distance between two geographic coordinates in meters.
 */
export function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000; // Earth radius in meters
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
            Math.cos(toRad(lat2)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
}
/**
 * Find nearby saved address matching current GPS location within a given threshold (default: 200m).
 */
export function findNearbySavedAddress(currentLat, currentLon, savedAddresses, thresholdMeters = 200) {
    if (!savedAddresses || savedAddresses.length === 0)
        return null;
    let closest = null;
    for (const addr of savedAddresses) {
        let aLat = addr.latitude;
        let aLon = addr.longitude;
        // Fallback: parse coords from map_link if not explicitly set
        if ((aLat === null || aLat === undefined || aLon === null || aLon === undefined) &&
            (addr.map_link || addr.maps_link)) {
            const link = addr.map_link || addr.maps_link || "";
            const qMatch = link.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/);
            if (qMatch) {
                aLat = parseFloat(qMatch[1]);
                aLon = parseFloat(qMatch[2]);
            }
        }
        if (aLat !== null &&
            aLat !== undefined &&
            aLon !== null &&
            aLon !== undefined &&
            !isNaN(aLat) &&
            !isNaN(aLon)) {
            const dist = calculateHaversineDistance(currentLat, currentLon, aLat, aLon);
            if (dist <= thresholdMeters) {
                if (!closest || dist < closest.distanceMeters) {
                    closest = { address: addr, distanceMeters: dist };
                }
            }
        }
    }
    return closest;
}
/**
 * Removes adjacent identical word/token repetitions such as:
 * "20/649 20/649 Tranch Road" -> "20/649 Tranch Road"
 * "Morena Morena" -> "Morena"
 */
export function deduplicateAdjacentTokens(str) {
    if (!str)
        return "";
    const tokens = str.trim().split(/\s+/);
    const result = [];
    for (let i = 0; i < tokens.length; i++) {
        const cur = tokens[i];
        const prev = result[result.length - 1];
        // Strip trailing/leading punctuation for comparison
        const curNorm = cur.toLowerCase().replace(/^[^\w/]+|[^\w/]+$/g, "");
        const prevNorm = prev ? prev.toLowerCase().replace(/^[^\w/]+|[^\w/]+$/g, "") : null;
        if (prevNorm && curNorm && prevNorm === curNorm) {
            continue;
        }
        result.push(cur);
    }
    return result.join(" ");
}
/**
 * Combines house/flat number and route/street cleanly without duplication.
 * e.g. ("20/649", "20/649 Tranch Road") -> "20/649 Tranch Road"
 *      ("20/649", "Tranch Road") -> "20/649 Tranch Road"
 */
export function combineHouseAndRoute(house, route) {
    const h = (house || "").trim();
    const r = (route || "").trim();
    if (!h)
        return r;
    if (!r)
        return h;
    if (r.toLowerCase().startsWith(h.toLowerCase()))
        return r;
    if (h.toLowerCase().includes(r.toLowerCase()))
        return h;
    return deduplicateAdjacentTokens(`${h} ${r}`);
}
/**
 * Deduplicates repeated address tokens, cleans double commas ",,", and trims parts.
 * e.g. "20/649 20/649 Tranch Road, Dattpura, Morena, Morena" -> "20/649 Tranch Road, Dattpura, Morena"
 */
export function cleanDuplicateAddressText(text) {
    if (!text)
        return "";
    // 1. Remove adjacent duplicate words within phrases
    let s = deduplicateAdjacentTokens(text);
    // 2. Normalize commas and spaces
    s = s.replace(/,(\s*,)+/g, ", ").replace(/\s{2,}/g, " ").trim();
    const rawParts = s.split(",").map((p) => deduplicateAdjacentTokens(p.trim())).filter(Boolean);
    const uniqueParts = [];
    for (const part of rawParts) {
        const pNorm = part.toLowerCase();
        const exists = uniqueParts.some((u) => {
            const uNorm = u.toLowerCase();
            return (uNorm === pNorm ||
                (uNorm.includes(pNorm) && pNorm.length > 3) ||
                (pNorm.includes(uNorm) && uNorm.length > 3 && !pNorm.includes(" ")));
        });
        if (!exists) {
            const subIdx = uniqueParts.findIndex((u) => {
                const uNorm = u.toLowerCase();
                return pNorm.startsWith(uNorm + " ") || pNorm.endsWith(" " + uNorm);
            });
            if (subIdx >= 0) {
                uniqueParts[subIdx] = part;
            }
            else {
                uniqueParts.push(part);
            }
        }
    }
    return uniqueParts.join(", ");
}
/**
 * Format any Address object into a clean, human-friendly display string
 * with ZERO repeated parts, no double commas, and intelligent fallback.
 */
export function formatAddressDisplay(addr) {
    if (!addr)
        return "";
    const parts = [];
    const house = (addr.complete_address || addr.house || "").trim();
    const street = (addr.street || "").trim();
    const area = (addr.area || "").trim();
    const combinedStreet = combineHouseAndRoute(house, street);
    if (combinedStreet)
        parts.push(combinedStreet);
    if (area && !combinedStreet.toLowerCase().includes(area.toLowerCase())) {
        parts.push(area);
    }
    if (addr.city)
        parts.push(addr.city.trim());
    if (addr.pincode)
        parts.push(addr.pincode.trim());
    return cleanDuplicateAddressText(parts.join(", "));
}
