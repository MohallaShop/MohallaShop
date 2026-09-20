export type ProductTheme = {
  bg: string;
  border: string;
  badgeBg: string;
  badgeText: string;
  cardBg: string;
};

/**
 * MohallaMart Unified Premium Purple Theme
 * Ensures all product cards across desktop, mobile, and tablet
 * strictly follow the brand's purple aesthetic without jarring green/amber/rose borders.
 */
export function getProductTheme(_name = "", _category = ""): ProductTheme {
  return {
    bg: "bg-gradient-to-b from-[#F8F5FF] to-[#EDE9FE]/60",
    border: "border-[#E8DFFF] hover:border-[#6C2BD9]/50",
    badgeBg: "bg-[#6C2BD9]",
    badgeText: "text-white",
    cardBg: "bg-white hover:shadow-xs",
  };
}
