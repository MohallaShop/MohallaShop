import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo } from "react";
export const CATEGORY_SECTIONS = [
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
                image: "/categories/basket-all.jpg",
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
                image: "/categories/snacks.jpg",
                badge: "Popular",
                description: "Crispy chips, bhujia, sev & traditional namkeen",
                itemCount: "60+ items",
            },
            {
                id: "sweets-chocolates",
                name: "Sweets &\nChocolates",
                cleanQuery: "snacks",
                image: "/categories/sweets-chocolates.jpg",
                description: "Chocolates, mithai, toffees & dessert treats",
                itemCount: "40+ items",
            },
            {
                id: "drinks-juices",
                name: "Drinks &\nJuices",
                cleanQuery: "beverages",
                image: "/categories/beverages.jpg",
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
                image: "/categories/instant-food.jpg",
                description: "Noodles, pasta, ready meals & soups",
                itemCount: "35+ items",
            },
            {
                id: "sauces-spreads",
                name: "Sauces &\nSpreads",
                cleanQuery: "grocery",
                image: "/categories/sauces-spreads.jpg",
                description: "Ketchup, mayonnaise, jams & bread spreads",
                itemCount: "25+ items",
            },
            {
                id: "paan-corner",
                name: "Paan\nCorner",
                cleanQuery: "snacks",
                image: "/categories/paan-corner.jpg",
                description: "Mouth fresheners, supari & paan delights",
                itemCount: "20+ items",
            },
            {
                id: "ice-creams",
                name: "Ice Creams\n& More",
                cleanQuery: "dairy",
                image: "/categories/ice-creams.jpg",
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
                image: "/categories/hair-care.jpg",
                description: "Shampoos, conditioners & nourishing hair oils",
                itemCount: "35+ items",
            },
            {
                id: "skin-face",
                name: "Skin &\nFace",
                cleanQuery: "personal-care",
                image: "/categories/skin-face.jpg",
                description: "Face wash, moisturizers & glowing skin creams",
                itemCount: "45+ items",
            },
            {
                id: "beauty-cosmetics",
                name: "Beauty &\nCosmetics",
                cleanQuery: "personal-care",
                image: "/categories/beauty-cosmetics.jpg",
                description: "Lipsticks, kajal, compacts & daily makeup",
                itemCount: "30+ items",
            },
            {
                id: "feminine-hygiene",
                name: "Feminine\nHygiene",
                cleanQuery: "personal-care",
                image: "/categories/feminine-hygiene.jpg",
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
                image: "/categories/sexual-wellness.jpg",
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
                image: "/categories/household.jpg",
                description: "Detergents, floor cleaners & dishwashing liquids",
                itemCount: "45+ items",
            },
            {
                id: "pooja-needs",
                name: "Pooja\nNeeds",
                cleanQuery: "household",
                image: "/categories/home-care.jpg",
                description: "Agarbatti, camphor, diya oil & pure samagri",
                itemCount: "25+ items",
            },
            {
                id: "kitchenware",
                name: "Kitchenware\n& Utensils",
                cleanQuery: "household",
                image: "/categories/kitchenware.jpg",
                description: "Containers, bottles, utensils & storage essentials",
                itemCount: "30+ items",
            },
            {
                id: "stationery",
                name: "Stationery &\nElectricals",
                cleanQuery: "household",
                image: "/categories/stationery.jpg",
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
                image: "/categories/home-care.jpg",
                description: "Room sprays, mosquito repellents & naphthalene balls",
                itemCount: "25+ items",
            },
            {
                id: "disposables-trash",
                name: "Disposables &\nTrash Bags",
                cleanQuery: "household",
                image: "/categories/kitchenware.jpg",
                description: "Garbage bags, aluminum foils, tissues & paper plates",
                itemCount: "20+ items",
            },
            {
                id: "laundry-care",
                name: "Laundry Care\n& Fabric Wash",
                cleanQuery: "household",
                image: "/categories/household.jpg",
                badge: "Popular",
                description: "Detergent powders, liquid wash, fabric conditioners & bars",
                itemCount: "35+ items",
            },
        ],
    },
];
// Flattened for backward compatibility
export const ALL_DETAILED_CATEGORIES = CATEGORY_SECTIONS.flatMap((sec) => sec.items);
export default function CategoriesPage({ onBack, onSelectCategory, onSelectCategoryTile, onCartClick, cartCount, }) {
    const [searchQuery, setSearchQuery] = useState("");
    const filteredItems = useMemo(() => {
        if (!searchQuery.trim())
            return null;
        const q = searchQuery.toLowerCase().trim();
        return ALL_DETAILED_CATEGORIES.filter((c) => c.name.toLowerCase().replace(/\n/g, " ").includes(q) ||
            c.cleanQuery.toLowerCase().includes(q) ||
            (c.description && c.description.toLowerCase().includes(q)));
    }, [searchQuery]);
    const handleCardClick = (cat) => {
        if (onSelectCategoryTile) {
            onSelectCategoryTile(cat);
        }
        else if (onSelectCategory) {
            onSelectCategory(cat.cleanQuery);
        }
    };
    return (_jsxs("div", { className: "categoriespage__container-001 animate-fade-in", children: [_jsx("div", { className: "categoriespage__layout-001", children: _jsx("div", { className: "categoriespage__layout-002", children: _jsxs("div", { children: [_jsxs("h1", { className: "categoriespage__heading-001", children: [_jsx("span", { children: "Shop by Category" }), _jsxs("span", { className: "categoriespage__status-badge-001", children: [ALL_DETAILED_CATEGORIES.length, " Categories"] })] }), _jsx("p", { className: "categoriespage__copy-001", children: "Explore all daily grocery and neighborhood store departments" })] }) }) }), _jsx("div", { className: "categoriespage__container-002", children: _jsxs("div", { className: "categoriespage__container-003", children: [_jsx("input", { type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: "Search categories (e.g. dairy, fruits, oil, snacks, medicines)...", className: "categoriespage__form-field-001" }), _jsx("span", { className: "categoriespage__text-002", children: "\uD83D\uDD0D" }), searchQuery && (_jsx("button", { type: "button", onClick: () => setSearchQuery(""), className: "categoriespage__action-button-003", children: "\u2715" }))] }) }), filteredItems !== null ? (filteredItems.length === 0 ? (_jsxs("div", { className: "categoriespage__card-001", children: [_jsx("div", { className: "categoriespage__container-004", children: "\uD83D\uDD0D" }), _jsx("h3", { className: "categoriespage__heading-002", children: "No Categories Found" }), _jsxs("p", { className: "categoriespage__copy-002", children: ["No category matching \"", searchQuery, "\". Try searching for fruits, milk, atta, snacks, or medicines."] }), _jsx("button", { type: "button", onClick: () => setSearchQuery(""), className: "categoriespage__action-button-004", children: "Clear Search" })] })) : (_jsxs("div", { className: "categoriespage__container-005", children: [_jsx("div", { className: "categoriespage__layout-003", children: _jsxs("h2", { className: "categoriespage__heading-003", children: ["Search Results (", filteredItems.length, ")"] }) }), _jsx("div", { className: "categoriespage__grid-001", children: filteredItems.map((cat) => (_jsx(CategoryCard, { cat: cat, onClick: () => handleCardClick(cat) }, cat.id))) })] }))) : (_jsx("div", { className: "categoriespage__container-006", children: CATEGORY_SECTIONS.map((section) => (_jsxs("section", { className: "categoriespage__section-001", children: [_jsxs("div", { className: "categoriespage__layout-003", children: [_jsx("h2", { className: "categoriespage__heading-004", children: section.title }), _jsxs("span", { className: "categoriespage__text-003", children: [section.items.length, " items"] })] }), _jsx("div", { className: "categoriespage__grid-001", children: section.items.map((cat) => (_jsx(CategoryCard, { cat: cat, onClick: () => handleCardClick(cat) }, cat.id))) })] }, section.id))) }))] }));
}
function CategoryCard({ cat, onClick, }) {
    const cleanName = cat.name.replace(/\n/g, " ");
    return (_jsxs("button", { type: "button", onClick: onClick, className: "categoriespage__action-button-005", "aria-label": `View ${cleanName}`, children: [_jsxs("div", { className: "categoriespage__layout-004", children: [_jsx("img", { src: cat.image, alt: cleanName, className: "categoriespage__image-001 drop-shadow-2xs", loading: "lazy" }), cat.badge && (_jsx("span", { className: "categoriespage__text-004", children: cat.badge }))] }), _jsx("span", { className: "categoriespage__text-005", children: cleanName })] }));
}
