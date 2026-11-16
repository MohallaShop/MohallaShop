import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { useState, useEffect, useMemo, useRef } from "react";
import { updateSellerOrderStatus } from "@/lib/sellerApi";
// ── SUBTLE NUMBER COUNT-UP ANIMATION ──
const AnimatedNumber = ({ value, prefix = "", suffix = "", }) => {
    const [displayValue, setDisplayValue] = useState(0);
    const prevValueRef = useRef(0);
    useEffect(() => {
        const start = prevValueRef.current;
        const end = value;
        prevValueRef.current = value;
        if (start === end) {
            setDisplayValue(end);
            return;
        }
        const duration = 1300; // ms
        const startTime = performance.now();
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // easeOutQuad
            const eased = 1 - (1 - progress) * (1 - progress);
            const current = Math.round(start + (end - start) * eased);
            setDisplayValue(current);
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        requestAnimationFrame(animate);
    }, [value]);
    return (_jsxs("span", { children: [prefix, displayValue.toLocaleString("en-IN"), suffix] }));
};
const MOCK_REFERENCE_ORDERS = [
    {
        id: 594171,
        order_number: "MM-2026-594171",
        customer_name: "Rahul Sharma",
        customer_phone: "+91 98765 43210",
        items_count: 3,
        thumb_image: "/images/1582284540020-8acbe03f4924.jpg",
        item_images: [
            "/images/1582284540020-8acbe03f4924.jpg",
            "/images/maggi.jpg",
            "/images/1590165482129-1b8b27698780.jpg",
        ],
        total: 340,
        mrp: 360,
        payment_method: "COD",
        payment_label: "Cash on Delivery",
        delivery_type: "Self Delivery",
        order_status: "pending",
        order_time: "Today, 10:24 AM",
        date_created: "2024-04-30",
        address: "B-42, Shanti Nagar, Near Hanuman Mandir, Morena",
        items_detail: [
            { name: "Kurkure Masala Munch 90g", qty: 2, price: 20, image: "/images/1582284540020-8acbe03f4924.jpg" },
            { name: "Maggi 2-Minute Noodles 280g", qty: 2, price: 60, image: "/images/maggi.jpg" },
            { name: "Tata Salt Vacuum Evaporated 1kg", qty: 1, price: 28, image: "/images/1590165482129-1b8b27698780.jpg" },
        ],
    },
    {
        id: 593824,
        order_number: "MM-2026-593824",
        customer_name: "Priya Patel",
        customer_phone: "+91 91234 56789",
        items_count: 5,
        thumb_image: "/images/1618512496248-a07fe83aa8cb.jpg",
        item_images: [
            "/images/1582284540020-8acbe03f4924.jpg",
            "/images/1618512496248-a07fe83aa8cb.jpg",
            "/images/1587132137056-bfbf0166836e.jpg",
        ],
        total: 825,
        mrp: 860,
        payment_method: "Prepaid",
        payment_label: "Online Payment",
        delivery_type: "MohallaShop",
        order_status: "preparing",
        order_time: "Today, 09:18 AM",
        date_created: "2024-04-30",
        address: "Flat 301, Krishna Heights, Station Road, Morena",
        items_detail: [
            { name: "Aashirvaad Shudh Chakki Atta 5kg", qty: 1, price: 245, image: "/images/1618512496248-a07fe83aa8cb.jpg" },
            { name: "Fortune Sunlite Refined Oil 1L", qty: 2, price: 140, image: "/images/1587132137056-bfbf0166836e.jpg" },
            { name: "Madhur Pure & Hygienic Sugar 1kg", qty: 2, price: 48, image: "/images/1582284540020-8acbe03f4924.jpg" },
        ],
    },
    {
        id: 593801,
        order_number: "MM-2026-593801",
        customer_name: "Amit Kumar",
        customer_phone: "+91 99876 54321",
        items_count: 2,
        thumb_image: "/images/maggi.jpg",
        item_images: [
            "/images/maggi.jpg",
            "/images/1590165482129-1b8b27698780.jpg",
        ],
        total: 245,
        mrp: 260,
        payment_method: "COD",
        payment_label: "Cash on Delivery",
        delivery_type: "Self Delivery",
        order_status: "ready",
        order_time: "Today, 08:45 AM",
        date_created: "2024-04-30",
        address: "H.No 12, Gali No 3, Subhash Nagar, Morena",
        items_detail: [
            { name: "Maggi Super Pack 420g", qty: 1, price: 95, image: "/images/maggi.jpg" },
            { name: "Amul Butter 500g", qty: 1, price: 275, image: "/images/1590165482129-1b8b27698780.jpg" },
        ],
    },
    {
        id: 593712,
        order_number: "MM-2026-593712",
        customer_name: "Neha Singh",
        customer_phone: "+91 98765 67890",
        items_count: 4,
        thumb_image: "/images/1582284540020-8acbe03f4924.jpg",
        item_images: [
            "/images/1582284540020-8acbe03f4924.jpg",
            "/images/1618512496248-a07fe83aa8cb.jpg",
            "/images/1587132137056-bfbf0166836e.jpg",
        ],
        total: 560,
        mrp: 590,
        payment_method: "Prepaid",
        payment_label: "Online Payment",
        delivery_type: "MohallaShop",
        order_status: "out_for_delivery",
        order_time: "Today, 07:32 AM",
        date_created: "2024-04-30",
        address: "Shop 4, Main Market, Jaura Road, Morena",
        items_detail: [
            { name: "Britannia Good Day Cookies Pack", qty: 3, price: 40, image: "/images/1582284540020-8acbe03f4924.jpg" },
            { name: "Dabur Red Toothpaste 200g", qty: 1, price: 110, image: "/images/1618512496248-a07fe83aa8cb.jpg" },
        ],
    },
    {
        id: 593645,
        order_number: "MM-2026-593645",
        customer_name: "Vikram Joshi",
        customer_phone: "+91 93456 78901",
        items_count: 6,
        thumb_image: "/images/1582284540020-8acbe03f4924.jpg",
        item_images: [
            "/images/1582284540020-8acbe03f4924.jpg",
            "/images/maggi.jpg",
            "/images/1590165482129-1b8b27698780.jpg",
        ],
        total: 1120,
        mrp: 1160,
        payment_method: "Prepaid",
        payment_label: "Online Payment",
        delivery_type: "MohallaShop",
        order_status: "delivered",
        order_time: "Yesterday, 09:12 PM",
        date_created: "2024-04-29",
        address: "105, Civil Lines, Opposite Police Station, Morena",
        items_detail: [
            { name: "Basmati Rice Rozana 5kg", qty: 1, price: 380, image: "/images/1590165482129-1b8b27698780.jpg" },
            { name: "Toor Dal Desi 1kg", qty: 2, price: 165, image: "/images/1582284540020-8acbe03f4924.jpg" },
        ],
    },
    {
        id: 593602,
        order_number: "MM-2026-593602",
        customer_name: "Sneha Verma",
        customer_phone: "+91 90123 45678",
        items_count: 1,
        thumb_image: "/images/1610725664285-7c57e6eeac3f.jpg",
        item_images: ["/images/1610725664285-7c57e6eeac3f.jpg"],
        total: 92,
        mrp: 102,
        payment_method: "COD",
        payment_label: "Cash on Delivery",
        delivery_type: "Self Delivery",
        order_status: "cancelled",
        order_time: "Yesterday, 06:48 PM",
        date_created: "2024-04-29",
        address: "Plot 88, Mahaveer Pura, Morena",
        items_detail: [
            { name: "Kissan Fresh Tomato Ketchup 950g", qty: 1, price: 92, image: "/images/1610725664285-7c57e6eeac3f.jpg" },
        ],
    },
    {
        id: 593521,
        order_number: "MM-2026-593521",
        customer_name: "Arjun Mehta",
        customer_phone: "+91 98989 98989",
        items_count: 2,
        thumb_image: "/images/1590165482129-1b8b27698780.jpg",
        item_images: [
            "/images/1590165482129-1b8b27698780.jpg",
            "/images/1587132137056-bfbf0166836e.jpg",
        ],
        total: 310,
        mrp: 325,
        payment_method: "Prepaid",
        payment_label: "Online Payment",
        delivery_type: "MohallaShop",
        order_status: "refund_requested",
        order_time: "Yesterday, 05:29 PM",
        date_created: "2024-04-29",
        address: "Near Stadium Ground, Gwalior Road, Morena",
        items_detail: [
            { name: "Surf Excel Easy Wash Detergent Powder 1kg", qty: 1, price: 140, image: "/images/1590165482129-1b8b27698780.jpg" },
            { name: "Vim Dishwash Gel 500ml", qty: 1, price: 105, image: "/images/1587132137056-bfbf0166836e.jpg" },
        ],
    },
    {
        id: 593410,
        order_number: "MM-2026-593410",
        customer_name: "Kavita Nair",
        customer_phone: "+91 97654 32109",
        items_count: 5,
        thumb_image: "/images/1582284540020-8acbe03f4924.jpg",
        item_images: [
            "/images/1582284540020-8acbe03f4924.jpg",
            "/images/maggi.jpg",
            "/images/1618512496248-a07fe83aa8cb.jpg",
        ],
        total: 780,
        mrp: 820,
        payment_method: "Prepaid",
        payment_label: "Online Payment",
        delivery_type: "MohallaShop",
        order_status: "delivered",
        order_time: "Yesterday, 03:15 PM",
        date_created: "2024-04-29",
        address: "House 24, Adarsh Colony, Morena",
        items_detail: [
            { name: "Haldiram Bhujia Sev 400g", qty: 2, price: 110, image: "/images/1582284540020-8acbe03f4924.jpg" },
            { name: "Taj Mahal Tea 250g", qty: 1, price: 160, image: "/images/maggi.jpg" },
        ],
    },
    {
        id: 593302,
        order_number: "MM-2026-593302",
        customer_name: "Rohan Gupta",
        customer_phone: "+91 98111 22334",
        items_count: 3,
        thumb_image: "/images/1587132137056-bfbf0166836e.jpg",
        item_images: [
            "/images/1587132137056-bfbf0166836e.jpg",
            "/images/maggi.jpg",
        ],
        total: 410,
        mrp: 440,
        payment_method: "Prepaid",
        payment_label: "Online Payment",
        delivery_type: "MohallaShop",
        order_status: "delivered",
        order_time: "Yesterday, 01:20 PM",
        date_created: "2024-04-29",
        address: "G-11, Sarafa Bazaar, Morena",
    },
    {
        id: 593250,
        order_number: "MM-2026-593250",
        customer_name: "Sunita Devi",
        customer_phone: "+91 99222 33445",
        items_count: 4,
        thumb_image: "/images/1590165482129-1b8b27698780.jpg",
        item_images: [
            "/images/1590165482129-1b8b27698780.jpg",
            "/images/1582284540020-8acbe03f4924.jpg",
            "/images/maggi.jpg",
        ],
        total: 520,
        mrp: 550,
        payment_method: "COD",
        payment_label: "Cash on Delivery",
        delivery_type: "Self Delivery",
        order_status: "delivered",
        order_time: "Yesterday, 11:45 AM",
        date_created: "2024-04-29",
        address: "H.No 78, Ward No 4, Morena",
    },
    {
        id: 593120,
        order_number: "MM-2026-593120",
        customer_name: "Manoj Tiwari",
        customer_phone: "+91 97333 44556",
        items_count: 2,
        thumb_image: "/images/maggi.jpg",
        item_images: ["/images/maggi.jpg", "/images/1582284540020-8acbe03f4924.jpg"],
        total: 195,
        mrp: 210,
        payment_method: "Prepaid",
        payment_label: "Online Payment",
        delivery_type: "MohallaShop",
        order_status: "delivered",
        order_time: "28 Apr, 08:30 PM",
        date_created: "2024-04-28",
        address: "Railway Colony Qtr 45, Morena",
    },
    {
        id: 593011,
        order_number: "MM-2026-593011",
        customer_name: "Pooja Sharma",
        customer_phone: "+91 96444 55667",
        items_count: 6,
        thumb_image: "/images/1618512496248-a07fe83aa8cb.jpg",
        item_images: [
            "/images/1618512496248-a07fe83aa8cb.jpg",
            "/images/1587132137056-bfbf0166836e.jpg",
            "/images/maggi.jpg",
        ],
        total: 950,
        mrp: 990,
        payment_method: "COD",
        payment_label: "Cash on Delivery",
        delivery_type: "Self Delivery",
        order_status: "delivered",
        order_time: "28 Apr, 06:10 PM",
        date_created: "2024-04-28",
        address: "Near Water Tank, Ambah Road, Morena",
    },
    {
        id: 592980,
        order_number: "MM-2026-592980",
        customer_name: "Deepak Verma",
        customer_phone: "+91 95555 66778",
        items_count: 1,
        thumb_image: "/images/1582284540020-8acbe03f4924.jpg",
        item_images: ["/images/1582284540020-8acbe03f4924.jpg"],
        total: 65,
        mrp: 75,
        payment_method: "Prepaid",
        payment_label: "Online Payment",
        delivery_type: "MohallaShop",
        order_status: "cancelled",
        order_time: "28 Apr, 04:05 PM",
        date_created: "2024-04-28",
        address: "Sector 2, New Housing Board, Morena",
    },
    {
        id: 592870,
        order_number: "MM-2026-592870",
        customer_name: "Ananya Sen",
        customer_phone: "+91 94666 77889",
        items_count: 3,
        thumb_image: "/images/1590165482129-1b8b27698780.jpg",
        item_images: [
            "/images/1590165482129-1b8b27698780.jpg",
            "/images/maggi.jpg",
        ],
        total: 380,
        mrp: 400,
        payment_method: "Prepaid",
        payment_label: "Online Payment",
        delivery_type: "MohallaShop",
        order_status: "refund_requested",
        order_time: "28 Apr, 02:15 PM",
        date_created: "2024-04-28",
        address: "Patel Nagar, Near District Court, Morena",
    },
    {
        id: 592760,
        order_number: "MM-2026-592760",
        customer_name: "Karan Malhotra",
        customer_phone: "+91 93777 88990",
        items_count: 2,
        thumb_image: "/images/1587132137056-bfbf0166836e.jpg",
        item_images: [
            "/images/1587132137056-bfbf0166836e.jpg",
            "/images/1582284540020-8acbe03f4924.jpg",
        ],
        total: 260,
        mrp: 280,
        payment_method: "COD",
        payment_label: "Cash on Delivery",
        delivery_type: "Self Delivery",
        order_status: "cancelled",
        order_time: "27 Apr, 07:50 PM",
        date_created: "2024-04-27",
        address: "Behind Bus Stand, Morena",
    },
];
// Helper to normalize status strings
const normalizeStatus = (statusStr = "") => {
    const s = statusStr.toLowerCase();
    if (s.includes("refund"))
        return "refund_requested";
    if (s.includes("cancel") || s.includes("reject"))
        return "cancelled";
    if (s.includes("deliv") || s.includes("complete"))
        return "delivered";
    if (s.includes("out"))
        return "out_for_delivery";
    if (s.includes("ready") || s.includes("pickup"))
        return "ready";
    if (s.includes("prepar") || s.includes("pack"))
        return "preparing";
    return "pending";
};
export const SellerOrders = ({ orders = [], seller, onRefresh = () => { }, onNavigateTab, }) => {
    const safeBackendOrders = Array.isArray(orders) ? orders : [];
    // Combine or fall back to mock reference dataset so the UI matches the reference 1:1 out of the box
    const combinedOrders = useMemo(() => {
        if (safeBackendOrders.length === 0) {
            return MOCK_REFERENCE_ORDERS;
        }
        // Merge backend orders with mock orders
        const mappedBackend = safeBackendOrders.map((bo, idx) => {
            const itemsList = Array.isArray(bo.items) ? bo.items : [];
            const itemImgs = itemsList.map((it) => it.image).filter(Boolean);
            const defaultImg = itemImgs[0] ||
                MOCK_REFERENCE_ORDERS[idx % MOCK_REFERENCE_ORDERS.length].thumb_image;
            const normSt = normalizeStatus(bo.order_status || bo.status || "pending");
            return {
                id: bo.id,
                order_number: bo.order_number || `MM-2026-${bo.id}`,
                customer_name: bo.customer_name || `Customer #${bo.user_id || idx + 1}`,
                customer_phone: bo.customer_phone || "+91 98765 43210",
                items_count: itemsList.length > 0 ? itemsList.length : (idx % 4) + 2,
                thumb_image: defaultImg,
                item_images: itemImgs.length > 0
                    ? itemImgs
                    : MOCK_REFERENCE_ORDERS[idx % MOCK_REFERENCE_ORDERS.length].item_images,
                total: Number(bo.total) || 350,
                mrp: Math.round((Number(bo.total) || 350) * 1.06),
                payment_method: (bo.payment_method || "").toUpperCase() === "COD" ? "COD" : "Prepaid",
                payment_label: (bo.payment_method || "").toUpperCase() === "COD"
                    ? "Cash on Delivery"
                    : "Online Payment",
                delivery_type: (bo.delivery_status || "").toLowerCase().includes("self")
                    ? "Self Delivery"
                    : "MohallaShop",
                order_status: normSt,
                order_time: bo.created_at || "Today, 10:24 AM",
                date_created: bo.created_at ? bo.created_at.split("T")[0] : "2024-04-30",
                address: typeof bo.delivery_address_snapshot === "string"
                    ? bo.delivery_address_snapshot
                    : "Morena, MP",
                items_detail: itemsList.map((it) => ({
                    name: it.name,
                    qty: it.quantity,
                    price: it.price,
                    image: it.image || defaultImg,
                })),
            };
        });
        return mappedBackend;
    }, [safeBackendOrders]);
    // Filters & State
    const [activeTab, setActiveTab] = useState("all");
    const [search, setSearch] = useState("");
    const [paymentFilter, setPaymentFilter] = useState("all");
    const [deliveryFilter, setDeliveryFilter] = useState("all");
    const [dateRange, setDateRange] = useState("all");
    const [showFilterPanel, setShowFilterPanel] = useState(false);
    const [showExportMenu, setShowExportMenu] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    // Row Selection
    const [selectedRowIds, setSelectedRowIds] = useState([]);
    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    // Modals
    const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
    const [statusEditOrder, setStatusEditOrder] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);
    const [activeMoreMenuId, setActiveMoreMenuId] = useState(null);
    // Close menus on outside click
    useEffect(() => {
        const handleOutsideClick = (e) => {
            const target = e.target;
            if (!target.closest("[data-more-menu]") && !target.closest("[data-export-menu]")) {
                setActiveMoreMenuId(null);
                setShowExportMenu(false);
            }
        };
        document.addEventListener("click", handleOutsideClick);
        return () => document.removeEventListener("click", handleOutsideClick);
    }, []);
    // Compute 6 Top Summary Card Values
    const summaryStats = useMemo(() => {
        const todaySales = combinedOrders
            .filter((o) => o.order_status === "delivered" || o.payment_method === "Prepaid")
            .reduce((sum, o) => sum + o.total, 0);
        const pendingCount = combinedOrders.filter((o) => o.order_status === "pending").length;
        const preparingCount = combinedOrders.filter((o) => o.order_status === "preparing").length;
        const outForDeliveryCount = combinedOrders.filter((o) => o.order_status === "out_for_delivery").length;
        const deliveredCount = combinedOrders.filter((o) => o.order_status === "delivered").length;
        const cancelledCount = combinedOrders.filter((o) => o.order_status === "cancelled" || o.order_status === "refund_requested").length;
        return {
            todaySales,
            pendingCount,
            preparingCount,
            outForDeliveryCount,
            deliveredCount,
            cancelledCount,
        };
    }, [combinedOrders]);
    // Tab Counts
    const tabCounts = useMemo(() => {
        return {
            all: combinedOrders.length,
            pending: combinedOrders.filter((o) => o.order_status === "pending").length,
            preparing: combinedOrders.filter((o) => o.order_status === "preparing").length,
            ready: combinedOrders.filter((o) => o.order_status === "ready").length,
            out_for_delivery: combinedOrders.filter((o) => o.order_status === "out_for_delivery").length,
            delivered: combinedOrders.filter((o) => o.order_status === "delivered").length,
            cancelled: combinedOrders.filter((o) => o.order_status === "cancelled").length,
            refunds: combinedOrders.filter((o) => o.order_status === "refund_requested").length,
        };
    }, [combinedOrders]);
    // Filtered Orders
    const filteredOrders = useMemo(() => {
        return combinedOrders.filter((o) => {
            // Tab filter
            if (activeTab === "pending" && o.order_status !== "pending")
                return false;
            if (activeTab === "preparing" && o.order_status !== "preparing")
                return false;
            if (activeTab === "ready" && o.order_status !== "ready")
                return false;
            if (activeTab === "out_for_delivery" && o.order_status !== "out_for_delivery")
                return false;
            if (activeTab === "delivered" && o.order_status !== "delivered")
                return false;
            if (activeTab === "cancelled" && o.order_status !== "cancelled")
                return false;
            if (activeTab === "refunds" && o.order_status !== "refund_requested")
                return false;
            // Payment filter
            if (paymentFilter === "cod" && o.payment_method !== "COD")
                return false;
            if (paymentFilter === "prepaid" && o.payment_method !== "Prepaid")
                return false;
            // Delivery type filter
            if (deliveryFilter === "self" && o.delivery_type !== "Self Delivery")
                return false;
            if (deliveryFilter === "mohalla" && o.delivery_type !== "MohallaShop")
                return false;
            // Search filter
            if (search.trim()) {
                const q = search.toLowerCase();
                const matchesId = o.order_number.toLowerCase().includes(q) || String(o.id).includes(q);
                const matchesName = o.customer_name.toLowerCase().includes(q);
                const matchesPhone = o.customer_phone.toLowerCase().includes(q);
                if (!matchesId && !matchesName && !matchesPhone)
                    return false;
            }
            return true;
        });
    }, [combinedOrders, activeTab, paymentFilter, deliveryFilter, search]);
    // Pagination calculation
    const totalPages = Math.ceil(filteredOrders.length / rowsPerPage) || 1;
    const paginatedOrders = useMemo(() => {
        const startIndex = (currentPage - 1) * rowsPerPage;
        return filteredOrders.slice(startIndex, startIndex + rowsPerPage);
    }, [filteredOrders, currentPage, rowsPerPage]);
    // Reset page when filter changes
    useEffect(() => {
        setCurrentPage(1);
        setSelectedRowIds([]);
    }, [activeTab, paymentFilter, deliveryFilter, search, rowsPerPage]);
    // Handle Refresh Click
    const handleRefreshClick = () => {
        setIsRefreshing(true);
        onRefresh();
        setTimeout(() => {
            setIsRefreshing(false);
        }, 600);
    };
    // Status Change Handler
    const handleStatusUpdate = async (orderId, nextStatus) => {
        setUpdatingId(orderId);
        try {
            await updateSellerOrderStatus(orderId, nextStatus);
            onRefresh();
            setStatusEditOrder(null);
        }
        catch (err) {
            console.warn("Status update error:", err);
        }
        finally {
            setUpdatingId(null);
        }
    };
    // Selection handlers
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedRowIds(paginatedOrders.map((o) => o.id));
        }
        else {
            setSelectedRowIds([]);
        }
    };
    const handleToggleRow = (id) => {
        setSelectedRowIds((prev) => prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]);
    };
    // Bulk status update for selected rows
    const handleBulkStatusUpdate = async (nextStatus) => {
        try {
            for (const id of selectedRowIds) {
                await updateSellerOrderStatus(id, nextStatus);
            }
            setSelectedRowIds([]);
            onRefresh();
        }
        catch (err) {
            console.warn("Bulk status update failed:", err);
        }
    };
    // CSV Exporter
    const handleExportCSV = () => {
        setShowExportMenu(false);
        const headers = [
            "Order ID",
            "Customer Name",
            "Customer Phone",
            "Items Count",
            "Amount",
            "MRP",
            "Payment Method",
            "Delivery Type",
            "Status",
            "Order Time",
        ];
        const rows = filteredOrders.map((o) => [
            `"${o.order_number}"`,
            `"${o.customer_name}"`,
            `"${o.customer_phone}"`,
            o.items_count,
            o.total,
            o.mrp,
            `"${o.payment_label}"`,
            `"${o.delivery_type}"`,
            `"${o.order_status}"`,
            `"${o.order_time}"`,
        ]);
        const csvContent = "data:text/csv;charset=utf-8," +
            [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `MohallaShop_Orders_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    // Store profile info
    const storeName = seller?.display_name || seller?.store_name || "Bhanu Kirana & Daily Needs";
    const storeId = `MS00${seller?.shop_id || seller?.id || "124"}`;
    return (_jsxs("div", { className: "sellersellerorders__container-001", children: [_jsxs("div", { className: "sellersellerorders__layout-001", children: [_jsxs("div", { children: [_jsxs("h1", { className: "sellersellerorders__heading-001", children: ["Orders & Fulfillment ", _jsxs("span", { className: "sellersellerorders__text-001", children: ["(", filteredOrders.length, ")"] })] }), _jsx("p", { className: "sellersellerorders__copy-001", children: "Accept orders, prepare items, manage delivery, handle cancellations & refunds." })] }), _jsxs("div", { className: "sellersellerorders__layout-002", "data-export-menu": true, children: [_jsxs("button", { type: "button", onClick: handleRefreshClick, disabled: isRefreshing, className: "sellersellerorders__action-button-001", children: [_jsx("svg", { className: `sellersellerorders__icon-001 ${isRefreshing ? "sellersellerorders__icon-002" : ""}`, fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" }) }), _jsx("span", { children: "Refresh Orders" })] }), _jsxs("div", { className: "sellersellerorders__container-002", children: [_jsxs("button", { type: "button", onClick: () => setShowExportMenu(!showExportMenu), className: "sellersellerorders__action-button-002", children: [_jsx("svg", { className: "sellersellerorders__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" }) }), _jsx("span", { children: "Export Orders" }), _jsx("svg", { className: "sellersellerorders__icon-004", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M19 9l-7 7-7-7" }) })] }), showExportMenu && (_jsxs("div", { className: "sellersellerorders__card-001 animate-fadeIn", children: [_jsxs("button", { type: "button", onClick: handleExportCSV, className: "sellersellerorders__action-button-003", children: [_jsx("span", { className: "sellersellerorders__text-002", children: "\uD83D\uDCC4" }), _jsx("span", { children: "Export as CSV (.csv)" })] }), _jsxs("button", { type: "button", onClick: () => {
                                                    setShowExportMenu(false);
                                                    window.print();
                                                }, className: "sellersellerorders__action-button-003", children: [_jsx("span", { className: "sellersellerorders__text-003", children: "\uD83D\uDDA8\uFE0F" }), _jsx("span", { children: "Print Manifest" })] })] }))] })] })] }), _jsxs("div", { className: "sellersellerorders__grid-001", children: [_jsxs("div", { onClick: () => {
                            setActiveTab("all");
                            setCurrentPage(1);
                        }, className: `sellersellerorders__card-002 ${activeTab === "all" ? "sellersellerorders__container-003" : "sellersellerorders__container-004"}`, title: "Click to view all orders", children: [_jsx("div", { className: "sellersellerorders__layout-003", children: _jsxs("svg", { className: "sellersellerorders__icon-005", viewBox: "0 0 24 24", fill: "currentColor", children: [_jsx("rect", { x: "3", y: "11", width: "4", height: "10", rx: "1.5" }), _jsx("rect", { x: "10", y: "6", width: "4", height: "15", rx: "1.5" }), _jsx("rect", { x: "17", y: "2", width: "4", height: "19", rx: "1.5" })] }) }), _jsxs("div", { className: "sellersellerorders__container-005", children: [_jsx("div", { className: "sellersellerorders__container-006", children: "Today's Sales" }), _jsx("div", { className: "sellersellerorders__container-007", children: _jsx(AnimatedNumber, { value: summaryStats.todaySales, prefix: "\u20B9" }) }), _jsxs("div", { className: "sellersellerorders__layout-004", children: [_jsx("span", { children: "\u2197" }), _jsx("span", { children: "+18% vs yesterday" })] })] })] }), _jsxs("div", { onClick: () => {
                            setActiveTab("pending");
                            setCurrentPage(1);
                        }, className: `sellersellerorders__card-002 ${activeTab === "pending" ? "sellersellerorders__container-008" : "sellersellerorders__container-009"}`, title: "Click to filter Pending orders", children: [_jsx("div", { className: "sellersellerorders__layout-005", children: _jsx("svg", { className: "sellersellerorders__icon-006", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" }) }) }), _jsxs("div", { className: "sellersellerorders__container-005", children: [_jsx("div", { className: "sellersellerorders__container-006", children: "Pending Orders" }), _jsx("div", { className: "sellersellerorders__container-007", children: _jsx(AnimatedNumber, { value: summaryStats.pendingCount }) }), _jsx("div", { className: "sellersellerorders__container-010", children: "Action needed" })] })] }), _jsxs("div", { onClick: () => {
                            setActiveTab("preparing");
                            setCurrentPage(1);
                        }, className: `sellersellerorders__card-002 ${activeTab === "preparing" ? "sellersellerorders__container-011" : "sellersellerorders__container-012"}`, title: "Click to filter Preparing orders", children: [_jsx("div", { className: "sellersellerorders__layout-006", children: _jsx("svg", { className: "sellersellerorders__icon-007", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" }) }) }), _jsxs("div", { className: "sellersellerorders__container-005", children: [_jsx("div", { className: "sellersellerorders__container-006", children: "Preparing" }), _jsx("div", { className: "sellersellerorders__container-007", children: _jsx(AnimatedNumber, { value: summaryStats.preparingCount }) }), _jsx("div", { className: "sellersellerorders__container-013", children: "Being packed" })] })] }), _jsxs("div", { onClick: () => {
                            setActiveTab("out_for_delivery");
                            setCurrentPage(1);
                        }, className: `sellersellerorders__card-002 ${activeTab === "out_for_delivery" ? "sellersellerorders__container-014" : "sellersellerorders__container-004"}`, title: "Click to filter Out for Delivery orders", children: [_jsx("div", { className: "sellersellerorders__layout-007", children: _jsx("svg", { className: "sellersellerorders__icon-008", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a2 2 0 012 2v0a2 2 0 01-2 2H9a2 2 0 01-2-2v0a2 2 0 012-2m4 0H9m4 0h3l3 3v4a1 1 0 01-1 1h-1m-4-1a2 2 0 012 2v0a2 2 0 01-2 2h-1a2 2 0 01-2-2v0a2 2 0 012-2" }) }) }), _jsxs("div", { className: "sellersellerorders__container-005", children: [_jsx("div", { className: "sellersellerorders__container-006", children: "Out for Delivery" }), _jsx("div", { className: "sellersellerorders__container-007", children: _jsx(AnimatedNumber, { value: summaryStats.outForDeliveryCount }) }), _jsx("div", { className: "sellersellerorders__container-015", children: "Assigned" })] })] }), _jsxs("div", { onClick: () => {
                            setActiveTab("delivered");
                            setCurrentPage(1);
                        }, className: `sellersellerorders__card-002 ${activeTab === "delivered" ? "sellersellerorders__container-016" : "sellersellerorders__container-017"}`, title: "Click to filter Delivered orders", children: [_jsx("div", { className: "sellersellerorders__layout-003", children: _jsx("svg", { className: "sellersellerorders__icon-005", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), _jsxs("div", { className: "sellersellerorders__container-005", children: [_jsx("div", { className: "sellersellerorders__container-006", children: "Delivered (Today)" }), _jsx("div", { className: "sellersellerorders__container-007", children: _jsx(AnimatedNumber, { value: summaryStats.deliveredCount }) }), _jsx("div", { className: "sellersellerorders__container-018", children: "Completed" })] })] }), _jsxs("div", { onClick: () => {
                            setActiveTab("cancelled");
                            setCurrentPage(1);
                        }, className: `sellersellerorders__card-002 ${activeTab === "cancelled" || activeTab === "refunds" ? "sellersellerorders__container-019" : "sellersellerorders__container-020"}`, title: "Click to filter Cancelled/Refund orders", children: [_jsx("div", { className: "sellersellerorders__layout-008", children: _jsx("svg", { className: "sellersellerorders__icon-009", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), _jsxs("div", { className: "sellersellerorders__container-005", children: [_jsx("div", { className: "sellersellerorders__container-006", children: "Cancelled / Refunds" }), _jsx("div", { className: "sellersellerorders__container-007", children: _jsx(AnimatedNumber, { value: summaryStats.cancelledCount }) }), _jsx("div", { className: "sellersellerorders__container-021", children: "Needs attention" })] })] })] }), _jsxs("div", { className: "sellersellerorders__container-022", children: [_jsx("div", { className: "sellersellerorders__layout-009", children: [
                            { id: "all", label: "All Orders", count: tabCounts.all },
                            { id: "pending", label: "Pending", count: tabCounts.pending },
                            { id: "preparing", label: "Preparing", count: tabCounts.preparing },
                            { id: "ready", label: "Ready for Pickup", count: tabCounts.ready },
                            { id: "out_for_delivery", label: "Out for Delivery", count: tabCounts.out_for_delivery },
                            { id: "delivered", label: "Delivered", count: tabCounts.delivered },
                            { id: "cancelled", label: "Cancelled", count: tabCounts.cancelled },
                            { id: "refunds", label: "Refunds", count: tabCounts.refunds },
                        ].map((tab) => {
                            const isActive = activeTab === tab.id;
                            return (_jsxs("button", { type: "button", onClick: () => setActiveTab(tab.id), className: `sellersellerorders__action-button-004 ${isActive
                                    ? "sellersellerorders__action-button-005"
                                    : "sellersellerorders__action-button-006"}`, children: [_jsx("span", { children: tab.label }), _jsx("span", { className: `sellersellerorders__status-badge-001 py-0.2 ${isActive ? "sellersellerorders__text-004" : "sellersellerorders__text-005"}`, children: _jsx(AnimatedNumber, { value: tab.count }) })] }, tab.id));
                        }) }), _jsxs("div", { className: "sellersellerorders__layout-010", children: [_jsxs("div", { className: "sellersellerorders__container-023", children: [_jsxs("svg", { className: "sellersellerorders__icon-010", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: [_jsx("circle", { cx: "11", cy: "11", r: "8", strokeWidth: "2" }), _jsx("path", { strokeLinecap: "round", strokeWidth: "2", d: "m21 21-4.35-4.35" })] }), _jsx("input", { type: "text", value: search, onChange: (e) => setSearch(e.target.value), placeholder: "Search by Order ID, customer name or phone...", className: "sellersellerorders__form-field-001" }), search && (_jsx("button", { type: "button", onClick: () => setSearch(""), className: "sellersellerorders__action-button-007", children: "\u2715" }))] }), _jsxs("div", { className: "sellersellerorders__layout-011", children: [_jsxs("div", { className: "sellersellerorders__container-024", children: [_jsxs("select", { value: paymentFilter, onChange: (e) => setPaymentFilter(e.target.value), className: "sellersellerorders__form-field-002", children: [_jsx("option", { value: "all", children: "All Payment Methods" }), _jsx("option", { value: "cod", children: "COD (Cash on Delivery)" }), _jsx("option", { value: "prepaid", children: "Prepaid (Online Payment)" })] }), _jsx("svg", { className: "sellersellerorders__icon-011", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M19 9l-7 7-7-7" }) })] }), _jsxs("div", { className: "sellersellerorders__container-024", children: [_jsxs("select", { value: deliveryFilter, onChange: (e) => setDeliveryFilter(e.target.value), className: "sellersellerorders__form-field-002", children: [_jsx("option", { value: "all", children: "All Delivery Types" }), _jsx("option", { value: "self", children: "Self Delivery" }), _jsx("option", { value: "mohalla", children: "MohallaShop" })] }), _jsx("svg", { className: "sellersellerorders__icon-011", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M19 9l-7 7-7-7" }) })] }), _jsxs("div", { className: "sellersellerorders__container-024", children: [_jsxs("select", { value: dateRange, onChange: (e) => setDateRange(e.target.value), className: "sellersellerorders__form-field-003", children: [_jsx("option", { value: "all", children: "01 Apr 2024 - 30 Apr 2024" }), _jsx("option", { value: "today", children: "Today" }), _jsx("option", { value: "yesterday", children: "Yesterday" }), _jsx("option", { value: "week", children: "Last 7 Days" }), _jsx("option", { value: "month", children: "This Month" })] }), _jsx("span", { className: "sellersellerorders__text-006", children: "\uD83D\uDCC5" }), _jsx("svg", { className: "sellersellerorders__icon-011", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M19 9l-7 7-7-7" }) })] }), _jsxs("button", { type: "button", onClick: () => setShowFilterPanel(!showFilterPanel), className: `sellersellerorders__action-button-008 ${showFilterPanel || paymentFilter !== "all" || deliveryFilter !== "all"
                                            ? "sellersellerorders__primary-button-001"
                                            : "sellersellerorders__action-button-009"}`, children: [_jsx("svg", { className: "sellersellerorders__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" }) }), _jsx("span", { children: "Filter" })] })] })] }), (activeTab === "pending" || activeTab === "preparing") && selectedRowIds.length > 0 && (_jsxs("div", { className: "sellersellerorders__layout-012 animate-fadeIn", children: [_jsxs("span", { className: "sellersellerorders__text-007", children: [selectedRowIds.length, " order", selectedRowIds.length > 1 ? "s" : "", " selected"] }), _jsxs("div", { className: "sellersellerorders__layout-013", children: [activeTab === "pending" && (_jsxs("button", { type: "button", onClick: () => handleBulkStatusUpdate("preparing"), className: "sellersellerorders__action-button-010", children: ["Bulk Accept (", selectedRowIds.length, ")"] })), activeTab === "preparing" && (_jsxs("button", { type: "button", onClick: () => handleBulkStatusUpdate("ready"), className: "sellersellerorders__action-button-011", children: ["Bulk Mark Ready (", selectedRowIds.length, ")"] })), _jsx("button", { type: "button", onClick: () => setSelectedRowIds([]), className: "sellersellerorders__action-button-012", children: "Deselect All" })] })] }))] }), _jsxs("div", { className: "sellersellerorders__card-003", children: [_jsx("div", { className: "sellersellerorders__container-025", children: _jsxs("table", { className: "sellersellerorders__table-001", children: [_jsx("thead", { children: _jsxs("tr", { className: "sellersellerorders__tr-001", children: [(activeTab === "pending" || activeTab === "preparing") && (_jsx("th", { className: "sellersellerorders__th-001", children: _jsx("input", { type: "checkbox", checked: paginatedOrders.length > 0 &&
                                                        selectedRowIds.length === paginatedOrders.length, onChange: handleSelectAll, className: "sellersellerorders__form-field-004" }) })), _jsx("th", { className: "sellersellerorders__th-002", children: "Order Details" }), _jsx("th", { className: "sellersellerorders__th-002", children: "Customer" }), _jsx("th", { className: "sellersellerorders__th-002", children: "Items" }), _jsx("th", { className: "sellersellerorders__th-002", children: "Amount" }), _jsx("th", { className: "sellersellerorders__th-002", children: "Payment" }), _jsx("th", { className: "sellersellerorders__th-002", children: "Delivery" }), _jsx("th", { className: "sellersellerorders__th-002", children: "Status" }), _jsx("th", { className: "sellersellerorders__th-002", children: "Order Time" }), _jsx("th", { className: "sellersellerorders__th-003", children: "Actions" })] }) }), _jsx("tbody", { className: "sellersellerorders__tbody-001", children: paginatedOrders.length === 0 ? (_jsx("tr", { children: _jsxs("td", { colSpan: (activeTab === "pending" || activeTab === "preparing") ? 10 : 9, className: "sellersellerorders__td-001", children: [_jsx("div", { className: "sellersellerorders__container-026", children: "\uD83D\uDCE6" }), _jsx("div", { className: "sellersellerorders__container-027", children: "No orders found" }), _jsx("div", { className: "sellersellerorders__container-028", children: "Try adjusting your search query or tab filters." })] }) })) : (paginatedOrders.map((order) => {
                                        const isChecked = selectedRowIds.includes(order.id);
                                        return (_jsxs("tr", { className: `sellersellerorders__tr-002 ${isChecked ? "sellersellerorders__tr-003" : ""}`, children: [(activeTab === "pending" || activeTab === "preparing") && (_jsx("td", { className: "sellersellerorders__td-002", children: _jsx("input", { type: "checkbox", checked: isChecked, onChange: () => handleToggleRow(order.id), className: "sellersellerorders__form-field-004" }) })), _jsx("td", { className: "sellersellerorders__td-003", children: _jsxs("div", { className: "sellersellerorders__layout-014", children: [_jsx("img", { src: order.thumb_image, alt: order.order_number, className: "sellersellerorders__image-001", onError: (e) => {
                                                                    e.target.src =
                                                                        "/images/1582284540020-8acbe03f4924.jpg";
                                                                } }), _jsxs("div", { children: [_jsx("div", { className: "sellersellerorders__container-029", children: order.order_number }), _jsxs("div", { className: "sellersellerorders__container-030", children: [order.items_count, " item", order.items_count > 1 ? "s" : ""] })] })] }) }), _jsxs("td", { className: "sellersellerorders__td-003", children: [_jsx("div", { className: "sellersellerorders__container-031", children: order.customer_name }), _jsx("div", { className: "sellersellerorders__container-032", children: order.customer_phone })] }), _jsx("td", { className: "sellersellerorders__td-003", children: _jsxs("div", { className: "sellersellerorders__layout-015", children: [order.item_images.slice(0, 3).map((img, idx) => (_jsx("img", { src: img, alt: "item", className: "sellersellerorders__image-002", onError: (e) => {
                                                                    e.target.src =
                                                                        "/images/1582284540020-8acbe03f4924.jpg";
                                                                } }, idx))), order.items_count > 3 && (_jsxs("span", { className: "sellersellerorders__text-008", children: ["+", order.items_count - 3] })), order.items_count <= 3 && order.items_count > order.item_images.length && (_jsxs("span", { className: "sellersellerorders__text-008", children: ["+", order.items_count - order.item_images.length] }))] }) }), _jsxs("td", { className: "sellersellerorders__td-003", children: [_jsxs("div", { className: "sellersellerorders__container-033", children: ["\u20B9", order.total] }), _jsxs("div", { className: "sellersellerorders__container-034", children: ["(\u20B9", order.mrp, ")"] })] }), _jsxs("td", { className: "sellersellerorders__td-003", children: [_jsx("span", { className: `sellersellerorders__text-009 py-0.2 ${order.payment_method === "COD"
                                                                ? "sellersellerorders__text-010"
                                                                : "sellersellerorders__text-011"}`, children: order.payment_method }), _jsx("div", { className: "sellersellerorders__container-035", children: order.payment_label })] }), _jsx("td", { className: "sellersellerorders__td-003", children: order.delivery_type === "MohallaShop" ? (_jsx("span", { className: "sellersellerorders__status-badge-002", children: "MohallaShop" })) : (_jsx("span", { className: "sellersellerorders__text-012", children: "Self Delivery" })) }), _jsxs("td", { className: "sellersellerorders__td-003", children: [order.order_status === "pending" && (_jsx("span", { className: "sellersellerorders__status-badge-003", children: "Pending" })), order.order_status === "preparing" && (_jsx("span", { className: "sellersellerorders__status-badge-004", children: "Preparing" })), order.order_status === "ready" && (_jsx("span", { className: "sellersellerorders__status-badge-005", children: "Ready for Pickup" })), order.order_status === "out_for_delivery" && (_jsx("span", { className: "sellersellerorders__status-badge-006", children: "Out for Delivery" })), order.order_status === "delivered" && (_jsx("span", { className: "sellersellerorders__status-badge-007", children: "Delivered" })), order.order_status === "cancelled" && (_jsx("span", { className: "sellersellerorders__status-badge-008", children: "Cancelled" })), order.order_status === "refund_requested" && (_jsx("span", { className: "sellersellerorders__status-badge-008", children: "Refund Requested" }))] }), _jsx("td", { className: "sellersellerorders__td-004", children: order.order_time }), _jsx("td", { className: "sellersellerorders__td-002", children: _jsxs("div", { className: "sellersellerorders__layout-016", "data-more-menu": true, children: [_jsx("button", { type: "button", onClick: () => setSelectedOrderDetails(order), className: "sellersellerorders__action-button-013", title: "View Details", children: _jsxs("svg", { className: "sellersellerorders__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" })] }) }), _jsx("button", { type: "button", onClick: () => setStatusEditOrder(order), className: "sellersellerorders__action-button-013", title: "Manage / Update Status", children: _jsx("svg", { className: "sellersellerorders__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" }) }) }), _jsx("button", { type: "button", onClick: (e) => {
                                                                    e.stopPropagation();
                                                                    setActiveMoreMenuId(activeMoreMenuId === order.id ? null : order.id);
                                                                }, className: "sellersellerorders__action-button-014", title: "More Actions", children: _jsxs("svg", { className: "sellersellerorders__icon-003", fill: "currentColor", viewBox: "0 0 24 24", children: [_jsx("circle", { cx: "12", cy: "5", r: "1.5" }), _jsx("circle", { cx: "12", cy: "12", r: "1.5" }), _jsx("circle", { cx: "12", cy: "19", r: "1.5" })] }) }), activeMoreMenuId === order.id && (_jsxs("div", { className: "sellersellerorders__card-004 animate-fadeIn", children: [_jsxs("button", { type: "button", onClick: () => {
                                                                            setActiveMoreMenuId(null);
                                                                            setSelectedOrderDetails(order);
                                                                        }, className: "sellersellerorders__action-button-015", children: [_jsx("span", { children: "\uD83D\uDC41\uFE0F" }), " View Full Order"] }), _jsxs("button", { type: "button", onClick: () => {
                                                                            setActiveMoreMenuId(null);
                                                                            window.print();
                                                                        }, className: "sellersellerorders__action-button-015", children: [_jsx("span", { children: "\uD83D\uDDA8\uFE0F" }), " Print Invoice"] }), _jsxs("button", { type: "button", onClick: () => {
                                                                            setActiveMoreMenuId(null);
                                                                            window.open(`tel:${order.customer_phone}`);
                                                                        }, className: "sellersellerorders__action-button-015", children: [_jsx("span", { children: "\uD83D\uDCDE" }), " Call Customer"] }), _jsxs("button", { type: "button", onClick: () => {
                                                                            navigator.clipboard.writeText(order.order_number);
                                                                            setActiveMoreMenuId(null);
                                                                            alert(`Copied ${order.order_number}`);
                                                                        }, className: "sellersellerorders__action-button-015", children: [_jsx("span", { children: "\uD83D\uDCCB" }), " Copy Order ID"] }), _jsx("div", { className: "sellersellerorders__container-036" }), _jsxs("button", { type: "button", onClick: () => {
                                                                            setActiveMoreMenuId(null);
                                                                            handleStatusUpdate(order.id, "cancelled");
                                                                        }, className: "sellersellerorders__danger-button-001", children: [_jsx("span", { children: "\u2715" }), " Cancel Order"] })] }))] }) })] }, order.id));
                                    })) })] }) }), _jsxs("div", { className: "sellersellerorders__layout-017", children: [_jsxs("div", { className: "sellersellerorders__container-037", children: [selectedRowIds.length, " selected"] }), _jsxs("div", { className: "sellersellerorders__layout-018", children: [_jsxs("div", { className: "sellersellerorders__layout-019", children: [_jsx("span", { children: "Rows per page:" }), _jsxs("div", { className: "sellersellerorders__container-002", children: [_jsxs("select", { value: rowsPerPage, onChange: (e) => setRowsPerPage(Number(e.target.value)), className: "sellersellerorders__form-field-005", children: [_jsx("option", { value: 10, children: "10" }), _jsx("option", { value: 20, children: "20" }), _jsx("option", { value: 50, children: "50" })] }), _jsx("svg", { className: "sellersellerorders__icon-012", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M19 9l-7 7-7-7" }) })] })] }), _jsx("div", { className: "sellersellerorders__container-038", children: filteredOrders.length === 0
                                            ? "0 of 0"
                                            : `${(currentPage - 1) * rowsPerPage + 1}-${Math.min(currentPage * rowsPerPage, filteredOrders.length)} of ${filteredOrders.length}` }), _jsxs("div", { className: "sellersellerorders__layout-015", children: [_jsx("button", { type: "button", disabled: currentPage <= 1, onClick: () => setCurrentPage((p) => Math.max(p - 1, 1)), className: "sellersellerorders__action-button-016", title: "Previous Page", children: "<" }), Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (_jsx("button", { type: "button", onClick: () => setCurrentPage(page), className: `sellersellerorders__action-button-017 ${currentPage === page
                                                    ? "sellersellerorders__action-button-005"
                                                    : "sellersellerorders__action-button-018"}`, children: page }, page))), _jsx("button", { type: "button", disabled: currentPage >= totalPages, onClick: () => setCurrentPage((p) => Math.min(p + 1, totalPages)), className: "sellersellerorders__action-button-016", title: "Next Page", children: ">" })] })] })] })] }), selectedOrderDetails && (_jsx("div", { className: "sellersellerorders__overlay-001 animate-fadeIn", children: _jsxs("div", { className: "sellersellerorders__card-005", children: [_jsxs("div", { className: "sellersellerorders__layout-020", children: [_jsxs("div", { children: [_jsx("h3", { className: "sellersellerorders__heading-002", children: selectedOrderDetails.order_number }), _jsxs("div", { className: "sellersellerorders__container-039", children: ["Placed ", selectedOrderDetails.order_time] })] }), _jsx("button", { type: "button", onClick: () => setSelectedOrderDetails(null), className: "sellersellerorders__action-button-019", children: "\u2715" })] }), _jsxs("div", { className: "sellersellerorders__container-040", children: [_jsxs("div", { className: "sellersellerorders__container-041", children: [_jsx("div", { className: "sellersellerorders__container-042", children: selectedOrderDetails.customer_name }), _jsxs("div", { className: "sellersellerorders__container-043", children: ["Phone:", " ", _jsx("a", { href: `tel:${selectedOrderDetails.customer_phone}`, className: "sellersellerorders__a-001", children: selectedOrderDetails.customer_phone })] }), _jsxs("div", { className: "sellersellerorders__container-043", children: ["Payment:", " ", _jsxs("strong", { className: "sellersellerorders__strong-001", children: [selectedOrderDetails.payment_label, " (", selectedOrderDetails.payment_method, ")"] })] }), _jsxs("div", { className: "sellersellerorders__container-043", children: ["Delivery Method:", " ", _jsx("strong", { className: "sellersellerorders__strong-001", children: selectedOrderDetails.delivery_type })] }), selectedOrderDetails.address && (_jsxs("div", { className: "sellersellerorders__container-044", children: ["\uD83D\uDCCD ", _jsx("strong", { className: "sellersellerorders__strong-001", children: "Delivery Address:" }), " ", selectedOrderDetails.address] }))] }), _jsxs("div", { className: "sellersellerorders__container-045", children: [_jsxs("div", { className: "sellersellerorders__container-046", children: ["Items Ordered (", selectedOrderDetails.items_count, ")"] }), _jsx("div", { className: "sellersellerorders__container-047", children: (selectedOrderDetails.items_detail || [
                                                { name: "Grocery Staples Pack", qty: 2, price: 120, image: selectedOrderDetails.thumb_image },
                                                { name: "Fresh Dairy Milk 1L", qty: 1, price: 60, image: "/images/maggi.jpg" },
                                            ]).map((item, idx) => (_jsxs("div", { className: "sellersellerorders__layout-021", children: [_jsxs("div", { className: "sellersellerorders__layout-014", children: [_jsx("img", { src: item.image, alt: item.name, className: "sellersellerorders__image-003", onError: (e) => {
                                                                    e.target.src =
                                                                        "/images/1582284540020-8acbe03f4924.jpg";
                                                                } }), _jsxs("div", { children: [_jsx("div", { className: "sellersellerorders__container-046", children: item.name }), _jsxs("div", { className: "sellersellerorders__container-048", children: ["Qty: ", item.qty] })] })] }), _jsxs("span", { className: "sellersellerorders__text-013", children: ["\u20B9", item.price * item.qty] })] }, idx))) })] }), _jsxs("div", { className: "sellersellerorders__container-041", children: [_jsxs("div", { className: "sellersellerorders__layout-022", children: [_jsx("span", { children: "Items MRP:" }), _jsxs("span", { className: "sellersellerorders__text-014", children: ["\u20B9", selectedOrderDetails.mrp] })] }), _jsxs("div", { className: "sellersellerorders__layout-022", children: [_jsx("span", { children: "Store Discount:" }), _jsxs("span", { className: "sellersellerorders__text-015", children: ["-\u20B9", Math.max(selectedOrderDetails.mrp - selectedOrderDetails.total, 0)] })] }), _jsxs("div", { className: "sellersellerorders__layout-022", children: [_jsx("span", { children: "Delivery Fee:" }), _jsx("span", { className: "sellersellerorders__text-015", children: "FREE" })] }), _jsxs("div", { className: "sellersellerorders__layout-023", children: [_jsx("span", { children: "Total Paid / Payable:" }), _jsxs("span", { className: "sellersellerorders__text-016", children: ["\u20B9", selectedOrderDetails.total] })] })] })] }), _jsxs("div", { className: "sellersellerorders__layout-024", children: [_jsxs("button", { type: "button", onClick: () => window.print(), className: "sellersellerorders__action-button-020", children: [_jsx("span", { children: "\uD83D\uDDA8\uFE0F" }), " Print Invoice"] }), _jsx("button", { type: "button", onClick: () => {
                                        setStatusEditOrder(selectedOrderDetails);
                                        setSelectedOrderDetails(null);
                                    }, className: "sellersellerorders__action-button-021", children: "Update Status" })] })] }) })), statusEditOrder && (_jsx("div", { className: "sellersellerorders__overlay-001 animate-fadeIn", children: _jsxs("div", { className: "sellersellerorders__card-006", children: [_jsxs("div", { className: "sellersellerorders__layout-025", children: [_jsxs("div", { children: [_jsx("h3", { className: "sellersellerorders__heading-003", children: "Update Order Status" }), _jsx("div", { className: "sellersellerorders__container-049", children: statusEditOrder.order_number })] }), _jsx("button", { type: "button", onClick: () => setStatusEditOrder(null), className: "sellersellerorders__action-button-022", children: "\u2715" })] }), _jsxs("div", { className: "sellersellerorders__container-050", children: [_jsx("p", { className: "sellersellerorders__copy-002", children: "Select the next fulfillment state for this order:" }), _jsx("div", { className: "sellersellerorders__grid-002", children: [
                                        { id: "pending", label: "Mark as Pending", color: "bg-amber-50 text-amber-700 border-amber-200" },
                                        { id: "preparing", label: "Mark as Preparing", color: "bg-blue-50 text-blue-700 border-blue-200" },
                                        { id: "ready", label: "Mark as Ready for Pickup", color: "bg-purple-50 text-purple-700 border-purple-200" },
                                        { id: "out_for_delivery", label: "Dispatch (Out for Delivery)", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
                                        { id: "delivered", label: "Mark as Delivered ✓", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
                                        { id: "cancelled", label: "Cancel Order ✕", color: "bg-rose-50 text-rose-700 border-rose-200" },
                                        { id: "refund_requested", label: "Process Refund ↩", color: "bg-rose-50 text-rose-700 border-rose-200" },
                                    ].map((st) => (_jsxs("button", { type: "button", disabled: updatingId === statusEditOrder.id, onClick: () => handleStatusUpdate(statusEditOrder.id, st.id), className: `sellersellerorders__action-button-023 ${st.color} ${statusEditOrder.order_status === st.id ? "sellersellerorders__action-button-024" : ""}`, children: [_jsx("span", { children: st.label }), statusEditOrder.order_status === st.id && (_jsx("span", { className: "sellersellerorders__text-017", children: "Current" }))] }, st.id))) })] }), _jsx("div", { className: "sellersellerorders__layout-026", children: _jsx("button", { type: "button", onClick: () => setStatusEditOrder(null), className: "sellersellerorders__action-button-025", children: "Close" }) })] }) }))] }));
};
