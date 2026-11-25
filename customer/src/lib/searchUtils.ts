/**
 * ============================================================================
 * MOHALLASHOP INTELLIGENT SEARCH UTILITIES
 * ============================================================================
 * Supports English, Hindi (Hinglish/Roman), and Devanagari script synonyms,
 * common phonetic variations, regional terms, and multi-word token matching.
 */

// Comprehensive dictionary of concept groups mapping all synonyms together
const SYNONYM_GROUPS: string[][] = [
  // ─── VEGETABLES & FRUITS ──────────────────────────────────────────────────
  ["potato", "potatoes", "aloo", "aalu", "aaloo", "alu", "aalo", "batata", "batato", "आलू", "आलु", "बटाटा"],
  ["tomato", "tomatoes", "tamatar", "tamaatar", "tamator", "tamater", "टमाटर"],
  ["onion", "onions", "pyaz", "pyaaz", "piyaz", "kanda", "kaanda", "dungri", "कांदा", "प्याज", "प्याज़"],
  ["ginger", "adrak", "adrakh", "adrakk", "aadu", "sonth", "अदरक", "अदरख"],
  ["garlic", "lahsun", "lehsun", "lasun", "lasan", "लहसुन", "लसन"],
  ["chilli", "chili", "chillies", "mirch", "mirchi", "hari mirch", "lal mirch", "teekha", "मिर्च", "मिर्ची", "हरी मिर्च", "लाल मिर्च"],
  ["lemon", "lime", "nimbu", "neebu", "limbu", "khatta", "नींबू", "निम्बू"],
  ["coriander", "cilantro", "dhaniya", "dhanya", "kothmir", "धनिया", "धनिआ"],
  ["mint", "pudina", "pudeena", "पुदीना"],
  ["spinach", "palak", "saag", "पालक", "साग"],
  ["cauliflower", "cabbage", "gobhi", "gobi", "patta gobhi", "phool gobhi", "band gobhi", "गोभी", "पत्ता गोभी", "फूल गोभी"],
  ["ladyfinger", "lady finger", "okra", "bhindi", "bhendi", "भिंडी", "भिन्डी"],
  ["brinjal", "eggplant", "baingan", "baigan", "bhanta", "बैंगन", "बैगन", "भांटा"],
  ["peas", "green peas", "matar", "muttar", "mattar", "मटर"],
  ["cucumber", "kheera", "khira", "kakdi", "kakri", "खीरा", "ककड़ी"],
  ["carrot", "carrots", "gajar", "gaajar", "गाजर"],
  ["radish", "mooli", "muli", "मूली"],
  ["capsicum", "bell pepper", "shimla mirch", "shimlamirch", "शिमला मिर्च"],
  ["bottle gourd", "lauki", "ghiya", "doodhi", "लौकी", "घिया"],
  ["bitter gourd", "karela", "करेला"],
  ["pumpkin", "kaddu", "sitaphal", "कद्दू"],
  ["fenugreek", "methi", "मेथी"],
  ["corn", "makka", "bhutta", "sweet corn", "मक्का", "भुट्टा"],
  ["apple", "apples", "seb", "saib", "सेब"],
  ["banana", "bananas", "kela", "kele", "केला", "केले"],
  ["mango", "mangoes", "aam", "keri", "आम"],
  ["orange", "oranges", "santra", "santre", "mosambi", "narangi", "citrus", "संतरा", "मौसमी", "मोसंबी"],
  ["pomegranate", "anar", "anaar", "अनार"],
  ["grapes", "grape", "angoor", "angur", "अंगूर"],
  ["papaya", "papita", "पपीता"],
  ["watermelon", "tarbooj", "tarbuj", "kalingad", "तरबूज"],
  ["guava", "amrood", "amrud", "अमरूद"],
  ["coconut", "nariyal", "naariyal", "नारियल"],
  ["dry fruits", "badam", "almond", "kaju", "cashew", "kishmish", "raisins", "walnut", "akhrot", "dry fruit", "काजू", "बादाम", "किशमिश", "अखरोट"],
  ["vegetable", "vegetables", "sabzi", "sabji", "tarkari", "bhaji", "भाजी", "सब्जी", "सब्ज़ी"],
  ["fruit", "fruits", "phal", "fal", "फल"],

  // ─── DAIRY, BREAKFAST & BAKERY ──────────────────────────────────────────
  ["milk", "doodh", "dudh", "dhoodh", "taaza", "amul", "chambal", "दूध", "दुध"],
  ["curd", "yogurt", "dahi", "dahee", "दही"],
  ["paneer", "panir", "cottage cheese", "chenna", "पनीर"],
  ["butter", "makhan", "makkhan", "maska", "मक्खन", "माखन"],
  ["ghee", "ghi", "desi ghee", "cow ghee", "घी", "देशी घी"],
  ["cheese", "cheez", "चीज़", "चीज"],
  ["bread", "double roti", "pav", "bun", "loaf", "ब्रेड", "पाव", "बन"],
  ["egg", "eggs", "anda", "ande", "अंडा", "अंडे", "अण्डा"],
  ["bakery", "cake", "cakes", "pastry", "pastries", "केक", "पेस्ट्री"],
  ["chicken", "murgi", "murga", "meat", "non veg", "nonveg", "गोश्त", "मुर्गा", "चिकन"],

  // ─── STAPLES, GRAINS & SPICES ───────────────────────────────────────────
  ["flour", "atta", "aata", "wheat", "gehu", "gehun", "chakki", "aashirvaad", "आटा", "गेहूं"],
  ["rice", "chawal", "chaawal", "bhaat", "basmati", "poha", "चावल", "भात"],
  ["dal", "daal", "lentil", "lentils", "pulses", "toor", "arhar", "moong", "chana", "urad", "masoor", "दाल", "दालें", "अरहर", "मूंग", "चना", "उड़द", "मसूर"],
  ["oil", "tel", "tail", "sarson", "mustard oil", "refined oil", "cooking oil", "fortune", "sunflower", "तेल", "सरसों तेल"],
  ["sugar", "cheeni", "chini", "shakkar", "bura", "boora", "mishri", "चीनी", "शक्कर"],
  ["salt", "namak", "tata salt", "sendha namak", "नमक"],
  ["turmeric", "haldi", "harde", "हल्दी"],
  ["cumin", "jeera", "jira", "zeera", "जीरा"],
  ["coriander powder", "dhaniya powder", "dhana", "धनिया पाउडर"],
  ["masala", "spices", "garam masala", "hing", "methi", "elaichi", "cardamom", "clove", "laung", "मसाला", "मसाले", "हींग", "इलायची", "लौंग"],
  ["tea", "chai", "chaay", "tea leaves", "patti", "tata tea", "taj mahal", "चाय", "चाय पत्ती"],
  ["coffee", "nescafe", "bru", "कॉफी", "कॉफ़ी"],
  ["besan", "gram flour", "chana flour", "बेसन"],
  ["sooji", "suji", "rawa", "rava", "semolina", "सूजी", "रवा"],
  ["maida", "refined flour", "मैदा"],
  ["jaggery", "gud", "gur", "गुड़", "गुड"],

  // ─── STORES, GENERAL & KIRANA ───────────────────────────────────────────
  ["kirana", "grocery", "ration", "kiryana", "daily needs", "general store", "provisions", "किराना", "राशन"],

  // ─── SNACKS, BEVERAGES & INSTANT FOODS ──────────────────────────────────
  ["chips", "crisps", "kurkure", "namkeen", "bhujia", "wafers", "sev", "lays", "चिप्स", "कुरकुरे", "नमकीन", "भुजिया"],
  ["noodle", "noodles", "maggi", "maggie", "chowmein", "yippee", "pasta", "मैगी", "नूडल्स", "पास्ता"],
  ["biscuit", "biscuits", "cookie", "cookies", "rusk", "parle-g", "marie", "good day", "बिस्कुट", "बिस्किट", "कुकीज"],
  ["chocolate", "chocolates", "mithai", "sweets", "sweet", "cadbury", "kitkat", "barfi", "laddu", "चॉकलेट", "मिठाई", "लड्डू"],
  ["juice", "cold drink", "soda", "sharbat", "cold-drink", "soft drink", "coke", "pepsi", "sprite", "thums up", "frooti", "कोल्ड ड्रिंक", "जूस", "शरबत"],

  // ─── PERSONAL CARE, HEALTH & ELECTRONICS ────────────────────────────────
  ["soap", "sabun", "body wash", "dettol", "lifebuoy", "dove", "lux", "साबुन", "बॉडी वॉश"],
  ["shampoo", "hair wash", "conditioner", "शैम्पू"],
  ["toothpaste", "paste", "colgate", "closeup", "dant kanti", "brush", "tooth brush", "मंजन", "टूथपेस्ट"],
  ["detergent", "washing powder", "surf", "surf excel", "tide", "aerial", "rin", "ghadi", "सर्फ", "डिटर्जेंट"],
  ["medicine", "medicines", "tablet", "tablets", "dawa", "dawai", "dawaii", "goli", "paracetamol", "dolo", "pain relief", "syrup", "capsule", "pharmacy", "chemist", "दवा", "दवाई", "गोली", "मेडिकल"],
  ["bandage", "first aid", "crepe", "cotton", "antiseptic", "पट्टी", "बैंडेज"],
  ["pooja", "agarbatti", "dhoop", "incense", "camphor", "kapoor", "diya", "अगरबत्ती", "धूप", "पूजा", "कपूर"],
  ["diaper", "pampers", "huggies", "baby care", "डायपर", "बेबी"],
  ["charger", "cable", "adapter", "earbuds", "earphone", "headphones", "gadget", "mobile", "phone", "electronics", "चार्ज", "चार्जर"],
];

// Precompute index for O(1) synonym lookups
const TERM_INDEX = new Map<string, Set<string>>();

for (const group of SYNONYM_GROUPS) {
  const groupSet = new Set<string>();
  for (const term of group) {
    groupSet.add(term.toLowerCase().trim());
  }
  for (const term of groupSet) {
    const existing = TERM_INDEX.get(term) || new Set<string>();
    for (const member of groupSet) {
      existing.add(member);
    }
    TERM_INDEX.set(term, existing);
  }
}

/**
 * Normalizes input string by removing special characters, excessive spaces, and accents
 */
export function normalizeSearchText(text: string): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Gets all equivalent synonyms for a term (including Hinglish and Hindi)
 */
export function getSynonymsForTerm(term: string): string[] {
  const clean = normalizeSearchText(term);
  if (!clean) return [];

  const results = new Set<string>([clean]);
  const indexed = TERM_INDEX.get(clean);
  if (indexed) {
    for (const syn of indexed) {
      results.add(syn);
    }
  }

  // Also check if any indexed term is a substring or word inside
  for (const [key, set] of TERM_INDEX.entries()) {
    if (clean.includes(key) || key.includes(clean)) {
      for (const syn of set) {
        results.add(syn);
      }
    }
  }

  return Array.from(results);
}

export type ProductSearchable = {
  name: string;
  shop?: string;
  category?: string;
  qty?: string;
  unit?: string;
  tags?: string[];
  description?: string;
};

/**
 * Intelligent product search matcher
 * Supports:
 * - Direct substring match in name, shop, category, or qty
 * - Hindi & Hinglish synonym expansion (e.g. searching "aalu" matches "Farm Fresh Potato")
 * - Multi-word query token matching
 */
export function matchesProductSearch(query: string, product: ProductSearchable): boolean {
  if (!query || !query.trim()) return true;
  if (!product || !product.name) return false;

  const cleanQ = normalizeSearchText(query);
  if (!cleanQ) return true;

  const prodName = normalizeSearchText(product.name);
  const prodShop = normalizeSearchText(product.shop || "");
  const prodCat = normalizeSearchText(product.category || "");
  const prodQty = normalizeSearchText(product.qty || product.unit || "");
  const fullProdText = `${prodName} ${prodShop} ${prodCat} ${prodQty}`;

  // 1. Direct exact or substring match
  if (fullProdText.includes(cleanQ)) return true;

  // 2. Query expansion via synonyms
  const queryTokens = cleanQ.split(" ").filter(Boolean);
  const expandedTokenSets: string[][] = queryTokens.map((token) => getSynonymsForTerm(token));

  // Check if EVERY token from query has at least one synonym or variation present in product text
  const allTokensMatch = expandedTokenSets.every((synonyms) =>
    synonyms.some((syn) => fullProdText.includes(syn))
  );

  if (allTokensMatch) return true;

  // 3. Reverse check: does any word in the product name map to a synonym in query?
  const nameTokens = prodName.split(" ").filter(Boolean);
  for (const nameWord of nameTokens) {
    const prodSynonyms = getSynonymsForTerm(nameWord);
    if (prodSynonyms.some((syn) => cleanQ.includes(syn) || syn.includes(cleanQ))) {
      return true;
    }
  }

  return false;
}

export type ShopSearchable = {
  name: string;
  tag?: string;
  dist?: string;
  address?: string;
};

/**
 * Intelligent shop search matcher
 */
export function matchesShopSearch(query: string, shop: ShopSearchable): boolean {
  if (!query || !query.trim()) return true;
  if (!shop || !shop.name) return false;

  const cleanQ = normalizeSearchText(query);
  if (!cleanQ) return true;

  const shopName = normalizeSearchText(shop.name);
  const shopTag = normalizeSearchText(shop.tag || "");
  const shopAddress = normalizeSearchText(shop.address || "");
  const fullShopText = `${shopName} ${shopTag} ${shopAddress}`;

  if (fullShopText.includes(cleanQ)) return true;

  const queryTokens = cleanQ.split(" ").filter(Boolean);
  const expandedSets = queryTokens.map((token) => getSynonymsForTerm(token));

  return expandedSets.some((synonyms) =>
    synonyms.some((syn) => fullShopText.includes(syn))
  );
}

export default {
  normalizeSearchText,
  getSynonymsForTerm,
  matchesProductSearch,
  matchesShopSearch,
};
