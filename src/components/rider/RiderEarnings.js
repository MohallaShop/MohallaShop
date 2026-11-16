import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { Wallet, ArrowDownLeft, CheckCircle2, AlertCircle, Coins, RefreshCw, History, X, } from "lucide-react";
import { fetchRiderEarnings, requestRiderPayout } from "@/lib/riderApi";
export const RiderEarnings = ({ rider, onRefreshRider, }) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);
    // Withdraw Modal State
    const [showWithdrawModal, setShowWithdrawModal] = useState(false);
    const [withdrawAmount, setWithdrawAmount] = useState("");
    const [withdrawing, setWithdrawing] = useState(false);
    const loadEarnings = async () => {
        setLoading(true);
        try {
            const res = await fetchRiderEarnings();
            if (res.success && res.data) {
                setData(res.data);
            }
            else {
                setError(res.error || "Failed to load earnings data.");
            }
        }
        catch {
            setError("Network error loading earnings.");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadEarnings();
    }, []);
    const handleWithdraw = async (e) => {
        e.preventDefault();
        const amount = Number(withdrawAmount);
        if (Number.isNaN(amount) || amount < 100) {
            setError("Minimum instant withdrawal amount is ₹100.");
            return;
        }
        const available = data?.wallet_balance ?? rider.wallet_balance ?? 0;
        if (amount > available) {
            setError(`Requested amount exceeds available balance (₹${available}).`);
            return;
        }
        setError(null);
        setWithdrawing(true);
        try {
            const res = await requestRiderPayout(amount);
            if (res.success) {
                setSuccessMsg(res.message || `₹${amount} withdrawal request submitted successfully!`);
                setShowWithdrawModal(false);
                setWithdrawAmount("");
                loadEarnings();
                onRefreshRider();
                setTimeout(() => setSuccessMsg(null), 4000);
            }
            else {
                setError(res.error || "Withdrawal failed.");
            }
        }
        catch {
            setError("Network error submitting payout.");
        }
        finally {
            setWithdrawing(false);
        }
    };
    const currentBalance = data?.wallet_balance ?? rider.wallet_balance ?? 0;
    const todayEarned = data?.today_earned ?? rider.today_earned ?? 0;
    const totalEarned = data?.total_earned ?? rider.total_earned ?? 0;
    const upiDestination = rider.upi_id || rider.bank_account_number || "Default UPI Account";
    return (_jsxs("div", { className: "riderriderearnings__container-001", children: [_jsxs("div", { className: "riderriderearnings__container-002", children: [_jsxs("div", { className: "riderriderearnings__layout-001", children: [_jsx("span", { className: "riderriderearnings__text-001", children: "Available Wallet Balance" }), _jsx("span", { className: "riderriderearnings__status-badge-001", children: "Instant IMPS Transfer" })] }), _jsxs("h2", { className: "riderriderearnings__heading-001", children: ["\u20B9", currentBalance] }), _jsxs("div", { className: "riderriderearnings__grid-001", children: [_jsxs("div", { children: [_jsx("p", { className: "riderriderearnings__copy-001", children: "Today's Shift Earning" }), _jsxs("p", { className: "riderriderearnings__copy-002", children: ["\u20B9", todayEarned] })] }), _jsxs("div", { children: [_jsx("p", { className: "riderriderearnings__copy-001", children: "Lifetime Earnings" }), _jsxs("p", { className: "riderriderearnings__copy-003", children: ["\u20B9", totalEarned] })] })] }), _jsxs("button", { type: "button", onClick: () => setShowWithdrawModal(true), disabled: currentBalance < 100, className: "riderriderearnings__action-button-001", children: [_jsx(ArrowDownLeft, { className: "riderriderearnings__arrowdownleft-001" }), _jsx("span", { children: "Withdraw to UPI / Bank Account" })] })] }), error && (_jsxs("div", { className: "riderriderearnings__layout-002", children: [_jsx(AlertCircle, { className: "riderriderearnings__alertcircle-001" }), _jsx("span", { children: error })] })), successMsg && (_jsxs("div", { className: "riderriderearnings__layout-003", children: [_jsx(CheckCircle2, { className: "riderriderearnings__checkcircle2-001" }), _jsx("span", { children: successMsg })] })), _jsxs("div", { className: "riderriderearnings__card-001", children: [_jsxs("h3", { className: "riderriderearnings__heading-002", children: [_jsx(Coins, { className: "riderriderearnings__coins-001" }), "Earnings Rate Card (Morena Sector)"] }), _jsxs("div", { className: "riderriderearnings__grid-002", children: [_jsxs("div", { className: "riderriderearnings__container-003", children: [_jsx("span", { className: "riderriderearnings__text-002", children: "Base Pay" }), _jsx("span", { className: "riderriderearnings__text-003", children: "\u20B930" }), _jsx("span", { className: "riderriderearnings__text-004", children: "Per order" })] }), _jsxs("div", { className: "riderriderearnings__container-003", children: [_jsx("span", { className: "riderriderearnings__text-002", children: "Distance" }), _jsx("span", { className: "riderriderearnings__text-003", children: "\u20B95/km" }), _jsx("span", { className: "riderriderearnings__text-004", children: "After 1.5 km" })] }), _jsxs("div", { className: "riderriderearnings__container-003", children: [_jsx("span", { className: "riderriderearnings__text-002", children: "Hex Surge" }), _jsx("span", { className: "riderriderearnings__text-005", children: "+\u20B915" }), _jsx("span", { className: "riderriderearnings__text-004", children: "Peak hours" })] })] })] }), _jsxs("div", { className: "riderriderearnings__card-002", children: [_jsxs("div", { className: "riderriderearnings__layout-004", children: [_jsxs("h3", { className: "riderriderearnings__heading-002", children: [_jsx(History, { className: "riderriderearnings__history-001" }), "Recent Trips History"] }), _jsxs("span", { className: "riderriderearnings__text-006", children: [data?.ledger?.length || 0, " Transactions"] })] }), data?.ledger && data.ledger.length > 0 ? (_jsx("div", { className: "riderriderearnings__container-004", children: data.ledger.slice(0, 6).map((entry) => (_jsxs("div", { className: "riderriderearnings__layout-005", children: [_jsxs("div", { className: "riderriderearnings__layout-006", children: [_jsx("div", { className: "riderriderearnings__layout-007", children: _jsx(ArrowDownLeft, { className: "riderriderearnings__arrowdownleft-002" }) }), _jsxs("div", { children: [_jsx("p", { className: "riderriderearnings__copy-004", children: entry.description || "Delivery Payout" }), _jsx("span", { className: "riderriderearnings__text-007", children: new Date(entry.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) })] })] }), _jsxs("div", { className: "riderriderearnings__container-005", children: [_jsxs("span", { className: "riderriderearnings__text-008", children: ["+\u20B9", entry.amount] }), _jsxs("span", { className: "riderriderearnings__text-009", children: ["Bal: \u20B9", entry.balance_after] })] })] }, entry.id))) })) : (_jsx("p", { className: "riderriderearnings__copy-005", children: "No completed trip earnings yet today. Complete your first delivery to see ledger credits!" }))] }), showWithdrawModal && (_jsx("div", { className: "riderriderearnings__overlay-001 animate-fade-in", children: _jsxs("div", { className: "riderriderearnings__card-003", children: [_jsxs("div", { className: "riderriderearnings__layout-008", children: [_jsxs("h3", { className: "riderriderearnings__heading-003", children: [_jsx(Wallet, { className: "riderriderearnings__wallet-001" }), "Instant Wallet Withdrawal"] }), _jsx("button", { type: "button", onClick: () => setShowWithdrawModal(false), className: "riderriderearnings__action-button-002", children: _jsx(X, { className: "riderriderearnings__x-001" }) })] }), _jsxs("div", { children: [_jsx("span", { className: "riderriderearnings__text-010", children: "Available Balance:" }), _jsxs("span", { className: "riderriderearnings__text-011", children: ["\u20B9", currentBalance] })] }), _jsxs("form", { onSubmit: handleWithdraw, className: "riderriderearnings__form-001", children: [_jsxs("div", { children: [_jsx("label", { className: "riderriderearnings__field-label-001", children: "Enter Amount to Withdraw (Min \u20B9100)" }), _jsxs("div", { className: "riderriderearnings__container-006", children: [_jsx("span", { className: "riderriderearnings__text-012", children: "\u20B9" }), _jsx("input", { type: "number", min: 100, max: currentBalance, required: true, value: withdrawAmount, onChange: (e) => setWithdrawAmount(e.target.value), placeholder: "e.g. 250", className: "riderriderearnings__form-field-001", autoFocus: true })] })] }), _jsx("div", { className: "riderriderearnings__layout-009", children: [100, 200, 500, currentBalance].map((amt, idx) => (_jsxs("button", { type: "button", disabled: amt > currentBalance, onClick: () => setWithdrawAmount(String(amt)), className: "riderriderearnings__primary-button-001", children: ["\u20B9", amt] }, idx))) }), _jsxs("div", { className: "riderriderearnings__container-007", children: [_jsx("span", { className: "riderriderearnings__text-013", children: "Payout Destination:" }), _jsx("span", { className: "riderriderearnings__text-014", children: upiDestination })] }), _jsxs("div", { className: "riderriderearnings__layout-010", children: [_jsx("button", { type: "button", onClick: () => setShowWithdrawModal(false), className: "riderriderearnings__action-button-003", children: "Cancel" }), _jsx("button", { type: "submit", disabled: withdrawing || !withdrawAmount, className: "riderriderearnings__success-button-001", children: withdrawing ? (_jsx(RefreshCw, { className: "riderriderearnings__refreshcw-001" })) : ("Confirm Withdrawal") })] })] })] }) }))] }));
};
export default RiderEarnings;
