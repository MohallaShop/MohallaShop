export type ProductTheme = {
  bg: string;
  border: string;
  badgeBg: string;
  badgeText: string;
  cardBg: string;
};

export function getProductTheme(name = "", category = ""): ProductTheme {
  const text = (name + " " + category).toLowerCase();

  // 1. Fresh Greens & Vegetables (Mint/Emerald pastel)
  if (
    text.includes("spinach") ||
    text.includes("palak") ||
    text.includes("cucumber") ||
    text.includes("kheera") ||
    text.includes("coriander") ||
    text.includes("dhania") ||
    text.includes("methi") ||
    text.includes("capsicum") ||
    text.includes("shimla") ||
    text.includes("bhindi") ||
    text.includes("okra") ||
    text.includes("peas") ||
    text.includes("matar") ||
    text.includes("cabbage") ||
    text.includes("cauliflower") ||
    text.includes("gobhi") ||
    text.includes("broccoli") ||
    text.includes("mint") ||
    text.includes("pudina")
  ) {
    return {
      bg: "bg-gradient-to-b from-[#EDFBF2] to-[#DCFCE7]",
      border: "border-[#B7F4CE]/80",
      badgeBg: "bg-[#16A34A]",
      badgeText: "text-white",
      cardBg: "bg-gradient-to-b from-white to-[#F6FDF8]",
    };
  }

  // 2. Fresh Reds, Tomatoes & Berries (Soft Rose/Berry pastel)
  if (
    text.includes("tomato") ||
    text.includes("tamatar") ||
    text.includes("apple") ||
    text.includes("seb") ||
    text.includes("pomegranate") ||
    text.includes("anar") ||
    text.includes("strawberry") ||
    text.includes("watermelon") ||
    text.includes("tarbooj") ||
    text.includes("chilli") ||
    text.includes("mirch") ||
    text.includes("cherry")
  ) {
    return {
      bg: "bg-gradient-to-b from-[#FDF1F3] to-[#FFE4E8]",
      border: "border-[#FECDD7]/80",
      badgeBg: "bg-[#E11D48]",
      badgeText: "text-white",
      cardBg: "bg-gradient-to-b from-white to-[#FEF5F7]",
    };
  }

  // 3. Carrots, Citrus & Orange Snacks (Warm Peach/Amber pastel)
  if (
    text.includes("carrot") ||
    text.includes("gajar") ||
    text.includes("orange") ||
    text.includes("santre") ||
    text.includes("mango") ||
    text.includes("aam") ||
    text.includes("papaya") ||
    text.includes("papita") ||
    text.includes("chips") ||
    text.includes("namkeen") ||
    text.includes("kurkure") ||
    text.includes("biscuit") ||
    text.includes("snack")
  ) {
    return {
      bg: "bg-gradient-to-b from-[#FFF4EB] to-[#FFEDD5]",
      border: "border-[#FED7AA]/80",
      badgeBg: "bg-[#EA580C]",
      badgeText: "text-white",
      cardBg: "bg-gradient-to-b from-white to-[#FFF8F1]",
    };
  }

  // 4. Dairy, Paneer, Atta, Rice, Dal & Potatoes (Warm Butter/Cream pastel)
  if (
    text.includes("milk") ||
    text.includes("doodh") ||
    text.includes("paneer") ||
    text.includes("butter") ||
    text.includes("cheese") ||
    text.includes("dahi") ||
    text.includes("curd") ||
    text.includes("amul") ||
    text.includes("atta") ||
    text.includes("flour") ||
    text.includes("rice") ||
    text.includes("chawal") ||
    text.includes("dal") ||
    text.includes("potato") ||
    text.includes("aloo") ||
    text.includes("egg") ||
    text.includes("anda") ||
    text.includes("bread") ||
    text.includes("banana") ||
    text.includes("kela")
  ) {
    return {
      bg: "bg-gradient-to-b from-[#FEF9EB] to-[#FEF3C7]",
      border: "border-[#FDE68A]/80",
      badgeBg: "bg-[#D97706]",
      badgeText: "text-white",
      cardBg: "bg-gradient-to-b from-white to-[#FFFDF3]",
    };
  }

  // 5. Onions, Grapes, Chocolates & Beverages (Brand Soft Lavender pastel)
  if (
    text.includes("onion") ||
    text.includes("pyaz") ||
    text.includes("brinjal") ||
    text.includes("baingan") ||
    text.includes("grapes") ||
    text.includes("angoor") ||
    text.includes("chocolate") ||
    text.includes("cadbury") ||
    text.includes("drink") ||
    text.includes("coke") ||
    text.includes("pepsi") ||
    text.includes("frooti")
  ) {
    return {
      bg: "bg-gradient-to-b from-[#F5EFFF] to-[#E9DFFF]",
      border: "border-[#DDD6FE]/80",
      badgeBg: "bg-[#6C2BD9]",
      badgeText: "text-white",
      cardBg: "bg-gradient-to-b from-white to-[#FAF6FF]",
    };
  }

  // 6. Default clean, soft lavender/purple grocery theme
  return {
    bg: "bg-gradient-to-b from-[#F7F4FF] to-[#EBE4FE]",
    border: "border-[#E4DAFF]/80",
    badgeBg: "bg-[#6C2BD9]",
    badgeText: "text-white",
    cardBg: "bg-gradient-to-b from-white to-[#FAF7FF]",
  };
}
