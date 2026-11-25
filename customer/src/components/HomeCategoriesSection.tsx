import React from "react";

export type CategoryTileItem = {
  id: string;
  name: string;
  img: string;
  emoji: string;
  bg: string;
  searchQuery: string;
  groupTitle?: string;
};

export type CategoryGroup = {
  id: string;
  title: string;
  categories: CategoryTileItem[];
};

export const HOME_CATEGORY_GROUPS: CategoryGroup[] = [
  {
    id: "grocery-kitchen",
    title: "Grocery & Kitchen",
    categories: [
      {
        id: "vegetables-fruits",
        name: "Vegetables & Fruits",
        img: "/categories/fruits-veg.jpg",
        emoji: "🍎",
        bg: "#FFFFFF",
        searchQuery: "fruits-veg",
      },
      {
        id: "atta-rice-dal",
        name: "Atta, Rice & Dal",
        img: "/categories/home-atta-dal.webp",
        emoji: "🌾",
        bg: "#FFFFFF",
        searchQuery: "atta-dal",
      },
      {
        id: "oil-ghee-masala",
        name: "Oil, Ghee & Masala",
        img: "/categories/oil-masala.jpg",
        emoji: "🫒",
        bg: "#FFFFFF",
        searchQuery: "oil-masala",
      },
      {
        id: "dairy-bread-eggs",
        name: "Dairy, Bread & Eggs",
        img: "/categories/home-milk.webp",
        emoji: "🥛",
        bg: "#FFFFFF",
        searchQuery: "dairy",
      },
      {
        id: "bakery-biscuits",
        name: "Bakery & Biscuits",
        img: "/categories/home-bakery.webp",
        emoji: "🍞",
        bg: "#FFFFFF",
        searchQuery: "bakery",
      },
      {
        id: "snacks-munchies",
        name: "Snacks & Munchies",
        img: "/categories/home-snacks.webp",
        emoji: "🍿",
        bg: "#FFFFFF",
        searchQuery: "snacks",
      },
      {
        id: "chicken-meat-fish",
        name: "Chicken, Meat & Fish",
        img: "/categories/meat-fish.jpg",
        emoji: "🍗",
        bg: "#FFFFFF",
        searchQuery: "meat-fish",
      },
      {
        id: "kitchenware-appliances",
        name: "Kitchenware & Appliances",
        img: "/categories/kitchenware.webp",
        emoji: "🍳",
        bg: "#FFFFFF",
        searchQuery: "household",
      },
    ],
  },
  {
    id: "snacks-drinks",
    title: "Snacks & Drinks",
    categories: [
      {
        id: "chips-namkeen",
        name: "Chips & Namkeen",
        img: "/categories/snacks.webp",
        emoji: "🍟",
        bg: "#FFFFFF",
        searchQuery: "snacks",
      },
      {
        id: "sweets-chocolates",
        name: "Sweets & Chocolates",
        img: "/categories/sweets-chocolates.webp",
        emoji: "🍫",
        bg: "#FFFFFF",
        searchQuery: "snacks",
      },
      {
        id: "drinks-juices",
        name: "Drinks & Juices",
        img: "/categories/beverages.webp",
        emoji: "🧃",
        bg: "#FFFFFF",
        searchQuery: "beverages",
      },
      {
        id: "tea-coffee-milk",
        name: "Tea, Coffee & Milk Drinks",
        img: "/categories/snacks-drinks.jpg",
        emoji: "☕",
        bg: "#FFFFFF",
        searchQuery: "beverages",
      },
      {
        id: "instant-food",
        name: "Instant Food",
        img: "/categories/instant-food.webp",
        emoji: "🍜",
        bg: "#FFFFFF",
        searchQuery: "snacks",
      },
      {
        id: "sauces-spreads",
        name: "Sauces & Spreads",
        img: "/categories/sauces-spreads.webp",
        emoji: "🥫",
        bg: "#FFFFFF",
        searchQuery: "oil-masala",
      },
      {
        id: "paan-corner",
        name: "Paan Corner",
        img: "/categories/paan-corner.webp",
        emoji: "🍃",
        bg: "#FFFFFF",
        searchQuery: "snacks",
      },
      {
        id: "ice-creams-more",
        name: "Ice Creams & More",
        img: "/categories/ice-creams.webp",
        emoji: "🍦",
        bg: "#FFFFFF",
        searchQuery: "dairy",
      },
    ],
  },
  {
    id: "beauty-personal-care",
    title: "Beauty & Personal Care",
    categories: [
      {
        id: "bath-body",
        name: "Bath & Body",
        img: "/categories/personal-care.jpg",
        emoji: "🧼",
        bg: "#FFFFFF",
        searchQuery: "personal-care",
      },
      {
        id: "hair",
        name: "Hair",
        img: "/categories/hair-care.webp",
        emoji: "🧴",
        bg: "#FFFFFF",
        searchQuery: "personal-care",
      },
      {
        id: "skin-face",
        name: "Skin & Face",
        img: "/categories/skin-face.webp",
        emoji: "✨",
        bg: "#FFFFFF",
        searchQuery: "personal-care",
      },
      {
        id: "beauty-cosmetics",
        name: "Beauty & Cosmetics",
        img: "/categories/beauty-cosmetics.webp",
        emoji: "💄",
        bg: "#FFFFFF",
        searchQuery: "personal-care",
      },
      {
        id: "feminine-hygiene",
        name: "Feminine Hygiene",
        img: "/categories/feminine-hygiene.webp",
        emoji: "🌸",
        bg: "#FFFFFF",
        searchQuery: "personal-care",
      },
      {
        id: "baby-care",
        name: "Baby Care",
        img: "/categories/baby-care.jpg",
        emoji: "👶",
        bg: "#FFFFFF",
        searchQuery: "baby-care",
      },
      {
        id: "health-pharma",
        name: "Health & Pharma",
        img: "/categories/medicines.jpg",
        emoji: "💊",
        bg: "#FFFFFF",
        searchQuery: "medicines",
      },
      {
        id: "sexual-wellness",
        name: "Sexual Wellness",
        img: "/categories/sexual-wellness.webp",
        emoji: "🛡️",
        bg: "#FFFFFF",
        searchQuery: "medicines",
      },
    ],
  },
  {
    id: "household-essentials",
    title: "Household Essentials",
    categories: [
      {
        id: "cleaning-laundry",
        name: "Cleaning & Laundry",
        img: "/categories/household.webp",
        emoji: "🧹",
        bg: "#FFFFFF",
        searchQuery: "household",
      },
      {
        id: "home-care",
        name: "Home Care",
        img: "/categories/home-care.webp",
        emoji: "🏠",
        bg: "#FFFFFF",
        searchQuery: "household",
      },
      {
        id: "kitchen-essentials",
        name: "Kitchen Essentials",
        img: "/categories/kitchenware.webp",
        emoji: "🍳",
        bg: "#FFFFFF",
        searchQuery: "household",
      },
      {
        id: "stationery-daily-needs",
        name: "Stationery & Daily Needs",
        img: "/categories/stationery.webp",
        emoji: "📚",
        bg: "#FFFFFF",
        searchQuery: "household",
      },
    ],
  },
];

export type HomeCategoriesSectionProps = {
  onSelectCategory: (category: CategoryTileItem) => void;
  groupId?: string;
  hideHeading?: boolean;
};

export const HomeCategoriesSection: React.FC<HomeCategoriesSectionProps> = ({
  onSelectCategory,
  groupId,
  hideHeading = false,
}) => {
  const groupsToRender = groupId
    ? HOME_CATEGORY_GROUPS.filter((g) => g.id === groupId)
    : HOME_CATEGORY_GROUPS;

  if (groupsToRender.length === 0) return null;

  return (
    <section
      aria-label="Category Discovery"
      className="homecategoriessection__section-001"
    >
      {groupsToRender.map((group) => (
        <div key={group.id} className="homecategoriessection__container-001">
          {/* Group Heading: Clean, bold, natural (No outer box/card) */}
          {!hideHeading && (
            <h2 className="homecategoriessection__heading-001">
              {group.title}
            </h2>
          )}

          {/* Blinkit-inspired 4-column mobile grid, expands to 7/8 columns on desktop */}
          <div
            className={`homecategoriessection__grid-001 ${
              group.categories.length === 7
                ? "homecategoriessection__container-002"
                : group.categories.length === 4
                ? "homecategoriessection__container-003"
                : "homecategoriessection__container-004"
            } homecategoriessection__container-005`}
          >
            {group.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory({ ...cat, groupTitle: group.title })}
                className="homecategoriessection__action-button-001"
                title={`Explore ${cat.name}`}
                aria-label={cat.name}
              >
                {/* Clean Floating Category Icon without background box */}
                <div className="homecategoriessection__layout-001">
                  <img
                    src={cat.img}
                    alt={cat.name}
                    className="homecategoriessection__image-001"
                    loading="lazy"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.style.display = "none";
                      const parent = target.parentElement;
                      if (parent && !parent.querySelector(".cat-emoji-fallback")) {
                        const span = document.createElement("span");
                        span.className = "cat-emoji-fallback text-3xl sm:text-4xl select-none";
                        span.innerText = cat.emoji;
                        parent.appendChild(span);
                      }
                    }}
                  />
                </div>

                {/* Category Label Below Tile */}
                <span className="homecategoriessection__text-001">
                  {cat.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
};

export default HomeCategoriesSection;
