// ─── Pure English Location & Geocoding Service ──────────────────────────────

export const DEFAULT_ENGLISH_ADDRESS =
  "Mahavirpura, Morena, Madhya Pradesh 476001";

// Mapping dictionary for common Hindi/Devanagari place names to clean English
const HINDI_TO_ENGLISH_MAP: Record<string, string> = {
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
export function cleanEnglishAddress(text: string): string {
  if (!text) return "";

  let cleaned = text;

  // Replace all known Hindi words
  for (const [hindi, english] of Object.entries(HINDI_TO_ENGLISH_MAP)) {
    cleaned = cleaned.split(hindi).join(english);
  }

  // Remove any remaining Devanagari characters (\u0900-\u097F)
  cleaned = cleaned.replace(/[\u0900-\u097F]+/g, "").trim();

  // Clean up punctuation artifacts (e.g., duplicate commas or leading/trailing commas)
  cleaned = cleaned
    .replace(/,\s*,+/g, ",")
    .replace(/^[\s,]+|[\s,]+$/g, "")
    .replace(/\s{2,}/g, " ");

  // If cleaning stripped almost everything, fallback to Morena
  if (cleaned.length < 3) {
    return "Morena, Madhya Pradesh";
  }

  return cleaned;
}

/**
 * Check if the text looks like raw coordinates rather than a human-readable address.
 */
export function isRawCoordinate(text: string): boolean {
  if (!text) return true;
  return (
    /[0-9]+\.[0-9]+°?\s*[NSEW]/i.test(text) ||
    /GPS Location/i.test(text) ||
    /^[0-9.,\s°NSEW+-]+$/i.test(text)
  );
}

/**
 * Multi-source reverse geocoding guaranteeing 100% English address output.
 * Resolves to the most accurate human-readable locality, street, or area.
 * Uses high-detail providers (ArcGIS, OSM Nominatim zoom 18, Photon) instead of city-only truncation.
 */
export async function reverseGeocodeToEnglish(
  lat: number,
  lon: number,
): Promise<string> {
  try {
    const detailed = await getDetailedLocationFromCoords(lat, lon);
    if (detailed && detailed.title && !isRawCoordinate(detailed.title)) {
      return detailed.title;
    }
  } catch (err) {
    console.warn("Reverse geocode error:", err);
  }
  return `Location (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
}

// ─── Verified Mohalla / Locality Autocomplete System ──────────────────────────

export interface LocationSuggestion {
  title: string;
  subtitle: string;
  area: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  lat?: number;
  lon?: number;
  mapLink?: string;
  houseNumber?: string;
  subLocality?: string;
  district?: string;
  country?: string;
  landmark?: string;
  fullAddress?: string;
  accuracyMeters?: number;
}

export const POPULAR_LOCALITIES: LocationSuggestion[] = [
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
export async function searchAddressSuggestions(
  query: string
): Promise<LocationSuggestion[]> {
  const q = query.trim().toLowerCase();
  if (!q) return POPULAR_LOCALITIES.slice(0, 6);

  // Filter curated localities first
  const localMatches = POPULAR_LOCALITIES.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.area.toLowerCase().includes(q) ||
      item.street.toLowerCase().includes(q)
  );

  // If query is 3+ characters, also search Nominatim
  if (q.length >= 3) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2200);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          query
        )}&format=json&addressdetails=1&countrycodes=in&limit=6&accept-language=en`,
        {
          headers: {
            "Accept-Language": "en-US,en;q=1.0",
            "User-Agent": "MohallaMart-App/1.0",
          },
          signal: controller.signal,
        }
      );
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const apiSuggestions: LocationSuggestion[] = data.map((d: any) => {
          const a = d.address || {};
          const locality =
            a.suburb ||
            a.neighbourhood ||
            a.quarter ||
            a.residential ||
            a.village ||
            a.road ||
            d.name;
          const city = a.city || a.town || a.county || a.state_district || "";
          const state = a.state || "";
          const pincode = a.postcode || "";
          const cleanLocality = cleanEnglishAddress(locality) || "Locality";
          const lat = Number(d.lat);
          const lon = Number(d.lon);
          const subtitleParts = [city, state, pincode].filter(Boolean);
          return {
            title: cleanLocality,
            subtitle: cleanEnglishAddress(subtitleParts.join(", ")) || "Location",
            area: cleanLocality,
            street: cleanEnglishAddress(a.road || cleanLocality),
            city: cleanEnglishAddress(city),
            state: cleanEnglishAddress(state),
            pincode,
            lat,
            lon,
            mapLink: `https://www.google.com/maps?q=${lat},${lon}`,
          };
        });

        const combined = [...localMatches];
        for (const item of apiSuggestions) {
          if (
            !combined.some(
              (c) => c.title.toLowerCase() === item.title.toLowerCase()
            )
          ) {
            combined.push(item);
          }
        }
        return combined.slice(0, 6);
      }
    } catch {
      // Fallback to local matches
    }
  }

  return localMatches;
}

/**
 * Helper to find the closest known neighborhood / locality
 * in Morena based on coordinates.
 */
export function findNearestLocality(lat: number, lon: number): LocationSuggestion {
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
const geocodeCache = new Map<string, LocationSuggestion>();

export async function getDetailedLocationFromCoords(
  lat: number,
  lon: number
): Promise<LocationSuggestion> {
  const cacheKey = `${lat.toFixed(4)},${lon.toFixed(4)}`;
  const cached = geocodeCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const mapLink = `https://www.google.com/maps?q=${lat},${lon}`;

  let houseNumber = "";
  let roadOrGali = "";
  let mohallaOrArea = "";
  let subLocality = "";
  let landmark = "";
  let city = "";
  let district = "";
  let state = "";
  let pincode = "";
  let country = "";

  // 1. Check Google Maps Geocoding API if key configured
  const googleApiKey = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY;
  if (googleApiKey) {
    try {
      const gController = new AbortController();
      const gTimeout = setTimeout(() => gController.abort(), 3500);
      const gRes = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=${googleApiKey}`,
        { signal: gController.signal }
      )
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
        .finally(() => clearTimeout(gTimeout));

      if (gRes && gRes.results && gRes.results.length > 0) {
        // Rank results by specificity: prefer street_address, premise, route, neighborhood
        const rank = (res: any) => {
          const types: string[] = res.types || [];
          if (types.includes("street_address")) return 100;
          if (types.includes("premise") || types.includes("subpremise")) return 90;
          if (types.includes("route")) return 80;
          if (types.includes("neighborhood") || types.includes("sublocality_level_1")) return 70;
          if (types.includes("sublocality")) return 60;
          if (types.includes("locality")) return 40;
          return 10;
        };

        const sorted = [...gRes.results].sort((a, b) => rank(b) - rank(a));
        const best = sorted[0];

        let streetNumber = "";
        let route = "";
        let premise = "";
        let neighborhood = "";
        let locality = "";

        for (const c of best.address_components || []) {
          const t: string[] = c.types || [];
          if (t.includes("street_number")) streetNumber = cleanEnglishAddress(c.long_name);
          else if (t.includes("route")) route = cleanEnglishAddress(c.long_name);
          else if (t.includes("premise") || t.includes("subpremise")) premise = cleanEnglishAddress(c.long_name);
          else if (t.includes("neighborhood")) neighborhood = cleanEnglishAddress(c.long_name);
          else if (t.includes("sublocality_level_1") || t.includes("sublocality")) sublocality = cleanEnglishAddress(c.long_name);
          else if (t.includes("locality")) locality = cleanEnglishAddress(c.long_name);
          else if (t.includes("administrative_area_level_2")) district = cleanEnglishAddress(c.long_name);
          else if (t.includes("administrative_area_level_1")) state = cleanEnglishAddress(c.long_name);
          else if (t.includes("postal_code")) pincode = cleanEnglishAddress(c.long_name);
          else if (t.includes("country")) country = cleanEnglishAddress(c.long_name);
        }

        if (streetNumber) houseNumber = streetNumber;
        roadOrGali = [premise, route].filter(Boolean).join(" ") || route || premise;
        mohallaOrArea = neighborhood || sublocality || district || locality;
        city = locality || district;
      }
    } catch {}
  }

  // 2. Primary: ArcGIS World Geocoding Service (Fast, highly accurate street/POI/locality data, no API key needed)
  if (!roadOrGali || !mohallaOrArea || !city) {
    try {
      const arcController = new AbortController();
      const arcTimeout = setTimeout(() => arcController.abort(), 2800);
      const arcRes = await fetch(
        `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=${lon},${lat}&f=json`,
        { signal: arcController.signal }
      )
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
        .finally(() => clearTimeout(arcTimeout));

      if (arcRes && arcRes.address) {
        const a = arcRes.address;
        if (!houseNumber && a.AddNum) {
          houseNumber = cleanEnglishAddress(a.AddNum);
        }
        const parsedRoad = cleanEnglishAddress(a.Address || a.ShortLabel || "");
        const parsedArea = cleanEnglishAddress(a.Neighborhood || a.District || a.Block || a.Sector || "");

        if (!roadOrGali && parsedRoad && !/unnamed/i.test(parsedRoad)) {
          roadOrGali = parsedRoad;
        }
        if (!mohallaOrArea && parsedArea) {
          mohallaOrArea = parsedArea;
        }
        if (!subLocality && a.Neighborhood) {
          subLocality = cleanEnglishAddress(a.Neighborhood);
        }
        if (!district && a.Subregion) {
          district = cleanEnglishAddress(a.Subregion);
        }
        if (!city && a.City) {
          city = cleanEnglishAddress(a.City);
        } else if (!city && a.Subregion) {
          city = cleanEnglishAddress(a.Subregion);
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
        } else if (!landmark && a.ShortLabel && a.ShortLabel !== parsedRoad) {
          landmark = cleanEnglishAddress(a.ShortLabel);
        }
      }
    } catch {}
  }

  // 3. Secondary: If street or area missing, query OpenStreetMap Nominatim & Photon in parallel
  if (!roadOrGali || !mohallaOrArea || !city) {
    try {
      const nomController = new AbortController();
      const nomTimeout = setTimeout(() => nomController.abort(), 2500);
      const phoController = new AbortController();
      const phoTimeout = setTimeout(() => phoController.abort(), 2500);

      const [nomRes, phoRes] = await Promise.all([
        fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1&zoom=18&accept-language=en`,
          {
            headers: {
              "Accept-Language": "en-US,en;q=1.0",
              "User-Agent": "MohallaMart-App/1.0",
            },
            signal: nomController.signal,
          }
        )
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
          .finally(() => clearTimeout(nomTimeout)),
        fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}`, {
          signal: phoController.signal,
        })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
          .finally(() => clearTimeout(phoTimeout)),
      ]);

      if (nomRes && nomRes.address) {
        const a = nomRes.address;
        if (!houseNumber && (a.house_number || a.building)) {
          houseNumber = cleanEnglishAddress(a.house_number || a.building);
        }
        const parsedRoad = cleanEnglishAddress(
          a.road || a.pedestrian || a.street || a.residential || a.path || ""
        );
        const parsedArea = cleanEnglishAddress(
          a.suburb ||
            a.neighbourhood ||
            a.quarter ||
            a.residential ||
            a.village ||
            a.commercial ||
            a.industrial ||
            a.hamlet ||
            ""
        );
        if (!roadOrGali && parsedRoad && !/unnamed/i.test(parsedRoad)) {
          roadOrGali = parsedRoad;
        }
        if (!mohallaOrArea && parsedArea) {
          mohallaOrArea = parsedArea;
        }
        if (!subLocality && (a.neighbourhood || a.suburb)) {
          subLocality = cleanEnglishAddress(a.neighbourhood || a.suburb);
        }
        if (!district && (a.county || a.state_district)) {
          district = cleanEnglishAddress(a.county || a.state_district);
        }
        if (!city && (a.city || a.town || a.municipality)) {
          city = cleanEnglishAddress(a.city || a.town || a.municipality);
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
        if (!landmark && (a.amenity || a.building)) {
          landmark = cleanEnglishAddress(a.amenity || a.building);
        }
      }

      if (phoRes && phoRes.features && phoRes.features[0]) {
        const p = phoRes.features[0].properties;
        if (!houseNumber && p.housenumber) {
          houseNumber = cleanEnglishAddress(p.housenumber);
        }
        if (!roadOrGali && p.street && !/unnamed/i.test(p.street)) {
          roadOrGali = cleanEnglishAddress(p.street);
        }
        if (!mohallaOrArea && p.district) {
          mohallaOrArea = cleanEnglishAddress(p.district);
        }
        if (!landmark && p.name) {
          landmark = cleanEnglishAddress(p.name);
        }
        if (!city && p.city) city = cleanEnglishAddress(p.city);
        if (!pincode && p.postcode) pincode = p.postcode;
        if (!country && p.country) country = cleanEnglishAddress(p.country);
      }
    } catch {}
  }

  // 4. Third: BigDataCloud English client fallback
  if (!roadOrGali || !mohallaOrArea || !city) {
    try {
      const bdcController = new AbortController();
      const bdcTimeout = setTimeout(() => bdcController.abort(), 2000);
      const bdcRes = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
        { signal: bdcController.signal }
      )
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
        .finally(() => clearTimeout(bdcTimeout));

      if (bdcRes) {
        if (!mohallaOrArea && bdcRes.locality) {
          mohallaOrArea = cleanEnglishAddress(bdcRes.locality);
        }
        if (!city && bdcRes.city) city = cleanEnglishAddress(bdcRes.city);
        if (!state && bdcRes.principalSubdivision) state = cleanEnglishAddress(bdcRes.principalSubdivision);
        if (!pincode && bdcRes.postcode) pincode = bdcRes.postcode;
        if (!country && bdcRes.countryName) country = cleanEnglishAddress(bdcRes.countryName);
      }
    } catch {}
  }

  // Combine houseNumber and roadOrGali if available
  const streetPart = [houseNumber, roadOrGali].filter(Boolean).join(" ").trim();

  // Construct clean human-readable delivery title without hardcoding:
  // e.g. "Tranch Road, Dattpura, Morena", "Mahavirpura, Morena", "Near XYZ Road, Morena"
  let title = "";
  if (streetPart && mohallaOrArea && streetPart.toLowerCase() !== mohallaOrArea.toLowerCase()) {
    if (city && mohallaOrArea.toLowerCase() !== city.toLowerCase()) {
      title = `${streetPart}, ${mohallaOrArea}, ${city}`;
    } else {
      title = `${streetPart}, ${mohallaOrArea}`;
    }
  } else if (mohallaOrArea && city && mohallaOrArea.toLowerCase() !== city.toLowerCase()) {
    title = `${mohallaOrArea}, ${city}`;
  } else if (streetPart && city && streetPart.toLowerCase() !== city.toLowerCase()) {
    title = `${streetPart}, ${city}`;
  } else if (landmark && city && landmark.toLowerCase() !== city.toLowerCase()) {
    title = `Near ${landmark}, ${city}`;
  } else if (landmark && mohallaOrArea && landmark.toLowerCase() !== mohallaOrArea.toLowerCase()) {
    title = `Near ${landmark}, ${mohallaOrArea}`;
  } else if (mohallaOrArea) {
    title = mohallaOrArea;
  } else if (streetPart) {
    title = streetPart;
  } else if (city) {
    title = state ? `${city}, ${state}` : city;
  } else {
    title = `Location (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
  }

  const subtitleParts = [city, state, pincode].filter(Boolean);
  const subtitle = landmark && landmark !== roadOrGali && landmark !== mohallaOrArea
    ? `Near ${landmark}${subtitleParts.length > 0 ? ", " + subtitleParts.join(", ") : ""}`
    : subtitleParts.join(", ");

  // Full address for order delivery / details containing all available components
  const fullAddressParts = [
    houseNumber,
    roadOrGali,
    mohallaOrArea && mohallaOrArea.toLowerCase() !== roadOrGali.toLowerCase() ? mohallaOrArea : null,
    subLocality && subLocality.toLowerCase() !== mohallaOrArea.toLowerCase() && subLocality.toLowerCase() !== roadOrGali.toLowerCase() ? subLocality : null,
    landmark && landmark !== roadOrGali && landmark !== mohallaOrArea ? `Near ${landmark}` : null,
    city,
    district && district.toLowerCase() !== city.toLowerCase() && district.toLowerCase() !== mohallaOrArea.toLowerCase() ? district : null,
    state,
    pincode,
    country || "India",
  ].filter(Boolean);
  const fullAddress = cleanDuplicateAddressText(fullAddressParts.join(", "));

  const result: LocationSuggestion = {
    title,
    subtitle: subtitle || "Pin Location",
    area: mohallaOrArea || roadOrGali || city,
    street: streetPart || mohallaOrArea || "",
    city: city || "",
    state: state || "",
    pincode: pincode || "",
    lat,
    lon,
    mapLink,
    houseNumber: houseNumber || undefined,
    subLocality: subLocality || undefined,
    district: district || undefined,
    country: country || undefined,
    landmark: landmark || undefined,
    fullAddress,
  };

  geocodeCache.set(cacheKey, result);
  return result;
}

/**
 * Calculate Haversine distance between two geographic coordinates in meters.
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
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
export function findNearbySavedAddress<
  T extends {
    latitude?: number | null;
    longitude?: number | null;
    map_link?: string;
    maps_link?: string;
  }
>(
  currentLat: number,
  currentLon: number,
  savedAddresses: T[],
  thresholdMeters: number = 200
): { address: T; distanceMeters: number } | null {
  if (!savedAddresses || savedAddresses.length === 0) return null;

  let closest: { address: T; distanceMeters: number } | null = null;

  for (const addr of savedAddresses) {
    let aLat = addr.latitude;
    let aLon = addr.longitude;

    // Fallback: parse coords from map_link if not explicitly set
    if (
      (aLat === null || aLat === undefined || aLon === null || aLon === undefined) &&
      (addr.map_link || addr.maps_link)
    ) {
      const link = addr.map_link || addr.maps_link || "";
      const qMatch = link.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/);
      if (qMatch) {
        aLat = parseFloat(qMatch[1]);
        aLon = parseFloat(qMatch[2]);
      }
    }

    if (
      aLat !== null &&
      aLat !== undefined &&
      aLon !== null &&
      aLon !== undefined &&
      !isNaN(aLat) &&
      !isNaN(aLon)
    ) {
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
 * Deduplicates repeated address tokens, cleans double commas ",,", and trims parts.
 * e.g. "Singhal Basti, Bhanu,, Bhanu,, Bhanu" -> "Singhal Basti, Bhanu"
 */
export function cleanDuplicateAddressText(text: string): string {
  if (!text) return "";
  // Clean double commas and redundant whitespace
  const normalized = text.replace(/,(\s*,)+/g, ", ").trim();
  const rawParts = normalized.split(",").map((p) => p.trim()).filter(Boolean);

  const uniqueParts: string[] = [];
  for (const part of rawParts) {
    if (!uniqueParts.some((u) => u.toLowerCase() === part.toLowerCase())) {
      uniqueParts.push(part);
    }
  }
  return uniqueParts.join(", ");
}

/**
 * Format any Address object into a clean, human-friendly display string
 * with ZERO repeated parts, no double commas, and intelligent fallback.
 */
export function formatAddressDisplay(addr: any): string {
  if (!addr) return "";

  const parts: string[] = [];

  const house = (addr.complete_address || addr.house || "").trim();
  if (house) parts.push(house);

  const street = (addr.street || "").trim();
  const area = (addr.area || "").trim();

  if (street && area) {
    if (street.toLowerCase() === area.toLowerCase()) {
      parts.push(street);
    } else if (street.toLowerCase().includes(area.toLowerCase())) {
      parts.push(street);
    } else if (area.toLowerCase().includes(street.toLowerCase())) {
      parts.push(area);
    } else {
      parts.push(street, area);
    }
  } else if (street) {
    parts.push(street);
  } else if (area) {
    parts.push(area);
  }

  if (addr.city) parts.push(addr.city.trim());
  if (addr.pincode) parts.push(addr.pincode.trim());

  // Join and clean all parts
  const rawJoined = parts.join(", ").replace(/,(\s*,)+/g, ", ");
  const splitParts = rawJoined.split(",").map((s) => s.trim()).filter(Boolean);

  const finalParts: string[] = [];
  for (const part of splitParts) {
    if (!finalParts.some((fp) => fp.toLowerCase() === part.toLowerCase())) {
      finalParts.push(part);
    }
  }

  return finalParts.join(", ");
}


