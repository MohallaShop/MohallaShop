import React, { useState, useMemo } from "react";
import CartIcon from "./CartIcon";

export type CategoryGridItem = {
  id: string;
  name: string;
  cleanQuery: string;
  image: string;
  badge?: "Fresh" | "Popular" | "Best Value";
  description?: string;
  itemCount?: string;
  popularItem?: string;
  bgColor?: string;
  borderColor?: string;
};

export type CategorySection = {
  id: string;
  title: string;
  items: CategoryGridItem[];
};

export type CategoriesPageProps = {
  onBack: () => void;
  onSelectCategory: (categoryName: string) => void;
  onSelectCategoryTile?: (item: CategoryGridItem) => void;
  onSelectProduct?: (product: any) => void;
  onCartClick: () => void;
  cartCount: number;
};

export const CATEGORY_SECTIONS: CategorySection[] = [
  {
    id: "grocery-kitchen",
    title: "Grocery & Kitchen",
    items: [
      {
        id: "fruits-veg",
        name: "Fruits &\nVegetables",
        cleanQuery: "fruits-veg",
        image: "/categories/fruits-veg.jpg",
        badge: "Fresh",
        description: "Farm-fresh daily fruits, leafy greens & organic vegetables from local mandi",
        itemCount: "45+ items",
      },
      {
        id: "dairy",
        name: "Dairy & Milk\nProducts",
        cleanQuery: "dairy",
        image: "/categories/dairy-milk.jpg",
        badge: "Fresh",
        description: "Pure milk, malai paneer, fresh dahi, butter & cheese slices",
        itemCount: "40+ items",
      },
      {
        id: "atta-dal",
        name: "Atta, Rice\n& Pulses",
        cleanQuery: "atta-dal",
        image: "/categories/atta-rice-dal.jpg",
        badge: "Popular",
        description: "Fresh chakki atta, premium basmati rice, unpolished dals",
        itemCount: "50+ items",
      },
      {
        id: "oil-masala",
        name: "Oil, Ghee\n& Masale",
        cleanQuery: "oil-masala",
        image: "/categories/oil-masala.jpg",
        badge: "Popular",
        description: "Cold-pressed mustard oil, desi ghee & spices",
        itemCount: "45+ items",
      },
      {
        id: "bakery",
        name: "Bakery &\nBreads",
        cleanQuery: "bakery",
        image: "/categories/bakery-bread.jpg",
        badge: "Fresh",
        description: "Fresh milk bread, brown bread, pav & rusks",
        itemCount: "30+ items",
      },
      {
        id: "meat-fish",
        name: "Eggs, Meat\n& Fish",
        cleanQuery: "meat-fish",
        badge: "Fresh",
        image: "/categories/meat-fish.jpg",
        description: "Farm-fresh table eggs, tender chicken & fish",
        itemCount: "25+ items",
      },
      {
        id: "dry-fruits",
        name: "Dry Fruits\n& Nuts",
        cleanQuery: "grocery",
        image: "/categories/basket-all.webp",
        badge: "Popular",
        description: "Almonds, cashews, raisins, walnuts & festive dry fruits",
        itemCount: "30+ items",
      },
      {
        id: "spices-seasonings",
        name: "Spices &\nSeasonings",
        cleanQuery: "oil-masala",
        image: "/categories/oil-masala.jpg",
        badge: "Fresh",
        description: "Whole spices, blended masalas & organic seasonings",
        itemCount: "35+ items",
      },
    ],
  },
  {
    id: "snacks-drinks",
    title: "Snacks & Drinks",
    items: [
      {
        id: "chips-namkeen",
        name: "Chips &\nNamkeen",
        cleanQuery: "snacks",
        image: "/categories/snacks.webp",
        badge: "Popular",
        description: "Crispy chips, bhujia, sev & traditional namkeen",
        itemCount: "60+ items",
      },
      {
        id: "sweets-chocolates",
        name: "Sweets &\nChocolates",
        cleanQuery: "snacks",
        image: "/categories/sweets-chocolates.webp",
        description: "Chocolates, mithai, toffees & dessert treats",
        itemCount: "40+ items",
      },
      {
        id: "drinks-juices",
        name: "Drinks &\nJuices",
        cleanQuery: "beverages",
        image: "/categories/beverages.webp",
        badge: "Popular",
        description: "Cold drinks, natural fruit juices & energy drinks",
        itemCount: "35+ items",
      },
      {
        id: "tea-coffee",
        name: "Tea, Coffee &\nMilk Drinks",
        cleanQuery: "beverages",
        image: "/categories/dairy-milk.jpg",
        description: "Premium tea leaves, instant coffee & health mixes",
        itemCount: "30+ items",
      },
      {
        id: "instant-food",
        name: "Instant\nFood",
        cleanQuery: "snacks",
        image: "/categories/instant-food.webp",
        description: "Noodles, pasta, ready meals & soups",
        itemCount: "35+ items",
      },
      {
        id: "sauces-spreads",
        name: "Sauces &\nSpreads",
        cleanQuery: "grocery",
        image: "/categories/sauces-spreads.webp",
        description: "Ketchup, mayonnaise, jams & bread spreads",
        itemCount: "25+ items",
      },
      {
        id: "paan-corner",
        name: "Paan\nCorner",
        cleanQuery: "snacks",
        image: "/categories/paan-corner.webp",
        description: "Mouth fresheners, supari & paan delights",
        itemCount: "20+ items",
      },
      {
        id: "ice-creams",
        name: "Ice Creams\n& More",
        cleanQuery: "dairy",
        image: "/categories/ice-creams.webp",
        badge: "Popular",
        description: "Ice cream cups, cones, bars & frozen desserts",
        itemCount: "30+ items",
      },
    ],
  },
  {
    id: "beauty-personal-care",
    title: "Beauty & Personal Care",
    items: [
      {
        id: "bath-body",
        name: "Bath &\nBody",
        cleanQuery: "personal-care",
        image: "/categories/personal-care.jpg",
        description: "Soaps, shower gels, body washes & scrubs",
        itemCount: "40+ items",
      },
      {
        id: "hair",
        name: "Hair\nCare",
        cleanQuery: "personal-care",
        image: "/categories/hair-care.webp",
        description: "Shampoos, conditioners & nourishing hair oils",
        itemCount: "35+ items",
      },
      {
        id: "skin-face",
        name: "Skin &\nFace",
        cleanQuery: "personal-care",
        image: "/categories/skin-face.webp",
        description: "Face wash, moisturizers & glowing skin creams",
        itemCount: "45+ items",
      },
      {
        id: "beauty-cosmetics",
        name: "Beauty &\nCosmetics",
        cleanQuery: "personal-care",
        image: "/categories/beauty-cosmetics.webp",
        description: "Lipsticks, kajal, compacts & daily makeup",
        itemCount: "30+ items",
      },
      {
        id: "feminine-hygiene",
        name: "Feminine\nHygiene",
        cleanQuery: "personal-care",
        image: "/categories/feminine-hygiene.webp",
        description: "Sanitary pads, intimate washes & wipes",
        itemCount: "25+ items",
      },
      {
        id: "baby-care",
        name: "Baby\nCare",
        cleanQuery: "personal-care",
        image: "/categories/baby-care.jpg",
        description: "Baby diapers, gentle wipes & baby food",
        itemCount: "30+ items",
      },
      {
        id: "health-pharma",
        name: "Health &\nPharma",
        cleanQuery: "medicines",
        image: "/categories/medicines.jpg",
        badge: "Popular",
        description: "Pain relief, first aid & essential wellness",
        itemCount: "40+ items",
      },
      {
        id: "sexual-wellness",
        name: "Sexual\nWellness",
        cleanQuery: "personal-care",
        image: "/categories/sexual-wellness.webp",
        description: "Personal wellness & protection essentials",
        itemCount: "20+ items",
      },
    ],
  },
  {
    id: "household-essentials",
    title: "Household Essentials",
    items: [
      {
        id: "home-cleaning",
        name: "Household &\nCleaning",
        cleanQuery: "household",
        image: "/categories/household.webp",
        description: "Detergents, floor cleaners & dishwashing liquids",
        itemCount: "45+ items",
      },
      {
        id: "pooja-needs",
        name: "Pooja\nNeeds",
        cleanQuery: "household",
        image: "/categories/home-care.webp",
        description: "Agarbatti, camphor, diya oil & pure samagri",
        itemCount: "25+ items",
      },
      {
        id: "kitchenware",
        name: "Kitchenware\n& Utensils",
        cleanQuery: "household",
        image: "/categories/kitchenware.webp",
        description: "Containers, bottles, utensils & storage essentials",
        itemCount: "30+ items",
      },
      {
        id: "stationery",
        name: "Stationery &\nElectricals",
        cleanQuery: "household",
        image: "/categories/stationery.webp",
        description: "Pens, notebooks, batteries & LED bulbs",
        itemCount: "35+ items",
      },
      {
        id: "pet-care",
        name: "Pet Care\n& Foods",
        cleanQuery: "pet-care",
        image: "/categories/pet-care.jpg",
        description: "Dog kibble, cat food treats & pet accessories",
        itemCount: "20+ items",
      },
      {
        id: "fresheners-repellents",
        name: "Air Fresheners\n& Repellents",
        cleanQuery: "household",
        image: "/categories/home-care.webp",
        description: "Room sprays, mosquito repellents & naphthalene balls",
        itemCount: "25+ items",
      },
      {
        id: "disposables-trash",
        name: "Disposables &\nTrash Bags",
        cleanQuery: "household",
        image: "/categories/kitchenware.webp",
        description: "Garbage bags, aluminum foils, tissues & paper plates",
        itemCount: "20+ items",
      },
      {
        id: "laundry-care",
        name: "Laundry Care\n& Fabric Wash",
        cleanQuery: "household",
        image: "/categories/household.webp",
        badge: "Popular",
        description: "Detergent powders, liquid wash, fabric conditioners & bars",
        itemCount: "35+ items",
      },
    ],
  },
];

// Flattened for backward compatibility
export const ALL_DETAILED_CATEGORIES: CategoryGridItem[] = CATEGORY_SECTIONS.flatMap(
  (sec) => sec.items
);

export default function CategoriesPage({
  onBack,
  onSelectCategory,
  onSelectCategoryTile,
  onCartClick,
  cartCount,
}: CategoriesPageProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase().trim();
    return ALL_DETAILED_CATEGORIES.filter(
      (c) =>
        c.name.toLowerCase().replace(/\n/g, " ").includes(q) ||
        c.cleanQuery.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const handleCardClick = (cat: CategoryGridItem) => {
    if (onSelectCategoryTile) {
      onSelectCategoryTile(cat);
    } else if (onSelectCategory) {
      onSelectCategory(cat.cleanQuery);
    }
  };

  return (
    <div className="categoriespage__container-001 animate-fade-in">
      {/* ─── 1. TOP HEADER ROW ─── */}
      <div className="categoriespage__layout-001">
        <div className="categoriespage__layout-002">
          <div>
            <h1 className="categoriespage__heading-001">
              <span>Shop by Category</span>
              <span className="categoriespage__status-badge-001">
                {ALL_DETAILED_CATEGORIES.length} Categories
              </span>
            </h1>
            <p className="categoriespage__copy-001">
              Explore all daily grocery and neighborhood store departments
            </p>
          </div>
        </div>
      </div>

      {/* ─── 2. SEARCH CATEGORIES ─── */}
      <div className="categoriespage__container-002">
        <div className="categoriespage__container-003">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories (e.g. dairy, fruits, oil, snacks, medicines)..."
            className="categoriespage__form-field-001"
          />
          <span className="categoriespage__text-002">
            🔍
          </span>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="categoriespage__action-button-003"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* ─── 3. CATEGORIES SECTIONS / SEARCH RESULTS ─── */}
      {filteredItems !== null ? (
        filteredItems.length === 0 ? (
          <div className="categoriespage__card-001">
            <div className="categoriespage__container-004">🔍</div>
            <h3 className="categoriespage__heading-002">
              No Categories Found
            </h3>
            <p className="categoriespage__copy-002">
              No category matching "{searchQuery}". Try searching for fruits, milk, atta, snacks, or medicines.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="categoriespage__action-button-004"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="categoriespage__container-005">
            <div className="categoriespage__layout-003">
              <h2 className="categoriespage__heading-003">
                Search Results ({filteredItems.length})
              </h2>
            </div>
            <div className="categoriespage__grid-001">
              {filteredItems.map((cat) => (
                <CategoryCard key={cat.id} cat={cat} onClick={() => handleCardClick(cat)} />
              ))}
            </div>
          </div>
        )
      ) : (
        <div className="categoriespage__container-006">
          {CATEGORY_SECTIONS.map((section) => (
            <section key={section.id} className="categoriespage__section-001">
              <div className="categoriespage__layout-003">
                <h2 className="categoriespage__heading-004">
                  {section.title}
                </h2>
                <span className="categoriespage__text-003">
                  {section.items.length} items
                </span>
              </div>
              <div className="categoriespage__grid-001">
                {section.items.map((cat) => (
                  <CategoryCard key={cat.id} cat={cat} onClick={() => handleCardClick(cat)} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryCard({
  cat,
  onClick,
}: {
  cat: CategoryGridItem;
  onClick: () => void;
}) {
  const cleanName = cat.name.replace(/\n/g, " ");

  return (
    <button
      type="button"
      onClick={onClick}
      className="categoriespage__action-button-005"
      aria-label={`View ${cleanName}`}
    >
      {/* Product Image Centered in Clean Transparent/Soft Frame */}
      <div className="categoriespage__layout-004">
        <img
          src={cat.image}
          alt={cleanName}
          className="categoriespage__image-001 drop-shadow-2xs"
          loading="lazy"
        />
        {cat.badge && (
          <span className="categoriespage__text-004">
            {cat.badge}
          </span>
        )}
      </div>

      {/* Title */}
      <span className="categoriespage__text-005">
        {cleanName}
      </span>
    </button>
  );
}
