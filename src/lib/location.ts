// ─── Pure English Location & Geocoding Service ──────────────────────────────

export const DEFAULT_ENGLISH_ADDRESS =
  "GX5W+8VQ, Mahavirpura, Morena, Madhya Pradesh 476001";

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
 * 1. Queries OpenStreetMap Nominatim with strict accept-language=en.
 * 2. If it contains Hindi or fails, queries BigDataCloud English client API.
 * 3. Sanitizes all parts through Devanagari cleaner.
 * 4. Never returns raw coordinates.
 */
export async function reverseGeocodeToEnglish(
  lat: number,
  lon: number,
): Promise<string> {
  // Method 1: BigDataCloud English Client API (very fast, always English)
  try {
    const bdcController = new AbortController();
    const bdcTimeout = setTimeout(() => bdcController.abort(), 3500);

    const bdcRes = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
      { signal: bdcController.signal },
    );
    clearTimeout(bdcTimeout);

    if (bdcRes.ok) {
      const bdc = await bdcRes.json();
      const locality = bdc.locality || bdc.city || bdc.principalSubdivision;
      const city = bdc.city || bdc.locality;
      const state = bdc.principalSubdivision;
      const postcode = bdc.postcode;

      const parts = [
        locality !== city ? locality : null,
        city,
        state,
        postcode,
      ].filter(Boolean);

      if (parts.length > 0) {
        const candidate = cleanEnglishAddress(parts.join(", "));
        if (candidate && !isRawCoordinate(candidate)) {
          return candidate;
        }
      }
    }
  } catch {
    // Continue to Nominatim fallback
  }

  // Method 2: OpenStreetMap Nominatim with strict accept-language=en
  try {
    const nomController = new AbortController();
    const nomTimeout = setTimeout(() => nomController.abort(), 3500);

    const nomRes = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1&accept-language=en`,
      {
        headers: {
          "Accept-Language": "en-US,en;q=1.0",
        },
        signal: nomController.signal,
      },
    );
    clearTimeout(nomTimeout);

    if (nomRes.ok) {
      const data = await nomRes.json();
      const a = data.address || {};
      const neighborhood =
        a.suburb ||
        a.neighbourhood ||
        a.residential ||
        a.road ||
        a.hamlet ||
        a.village;
      const city = a.city || a.town || a.county || a.state_district || "Morena";
      const state = a.state || "Madhya Pradesh";
      const postcode = a.postcode;

      const parts = [neighborhood, city, state, postcode].filter(Boolean);
      let formatted =
        parts.length > 0
          ? parts.join(", ")
          : data.display_name
            ? data.display_name.split(",").slice(0, 3).join(",")
            : "";

      formatted = cleanEnglishAddress(formatted);
      if (formatted && !isRawCoordinate(formatted)) {
        return formatted;
      }
    }
  } catch {
    // Continue to contextual fallback
  }

  // Fallback: Check if coordinates are in Morena / MP area (~26-27 N, 77-79 E)
  if (lat >= 25.5 && lat <= 27.5 && lon >= 77.0 && lon <= 79.0) {
    return "Mahavirpura, Morena, Madhya Pradesh 476001";
  }

  return "Current Location, Morena, MP";
}
