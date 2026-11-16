import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { fetchSellerApplication, checkSellerStatus } from "@/lib/sellerApi";
import { IconArrowLeft, IconArrowRight, IconCheck, IconFileText, IconShieldCheck, } from "./SellerIcons";
export const SellerApplicationStatus = ({ seller: initialSeller, onContinueRegistration, onResumeRegistration, onGoToDashboard, onOpenDashboard, onLogout, onBack, onBackToStore, }) => {
    const [mobileQuery, setMobileQuery] = useState(initialSeller?.mobile || "");
    const [currentSeller, setCurrentSeller] = useState(initialSeller || null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [checkingApproval, setCheckingApproval] = useState(false);
    const [checkNotice, setCheckNotice] = useState(null);
    const handleBack = onBack || onBackToStore || (() => { });
    const handleOpenDash = onGoToDashboard || onOpenDashboard || (() => { });
    const handleResume = onContinueRegistration || (() => onResumeRegistration?.(currentSeller?.step_progress || 1));
    const handleRefreshStatus = async () => {
        if (!currentSeller?.id)
            return;
        setCheckingApproval(true);
        setCheckNotice(null);
        try {
            const res = await checkSellerStatus(currentSeller.id);
            if (res.seller) {
                setCurrentSeller(res.seller);
                if (res.seller.status === "approved") {
                    setCheckNotice("Shop verified and approved by Admin! Opening dashboard...");
                    setTimeout(() => handleOpenDash(), 1000);
                }
                else {
                    setCheckNotice(`Status: ${res.seller.status.replace(/_/g, " ").toUpperCase()}. Awaiting Admin verification.`);
                }
            }
        }
        catch {
            setCheckNotice("Could not reach server to refresh status. Please try again.");
        }
        finally {
            setCheckingApproval(false);
        }
    };
    const handleSearch = async (e) => {
        e.preventDefault();
        const clean = mobileQuery.replace(/\D/g, "").slice(-10);
        if (clean.length !== 10) {
            setError("Please enter a valid 10-digit mobile number.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const res = await fetchSellerApplication(undefined, clean);
            if (res.seller) {
                setCurrentSeller(res.seller);
            }
            else {
                setError("No registration found for this mobile number.");
            }
        }
        catch {
            setError("No registration found for this mobile number. You can start a new application.");
        }
        finally {
            setIsLoading(false);
        }
    };
    const status = currentSeller?.status || "under_review";
    return (_jsx("div", { className: "sellersellerapplicationstatus__container-001", children: _jsxs("div", { className: "sellersellerapplicationstatus__container-002", children: [_jsxs("button", { type: "button", onClick: handleBack, className: "sellersellerapplicationstatus__action-button-001", children: [_jsx(IconArrowLeft, { className: "sellersellerapplicationstatus__iconarrowleft-001", size: 14 }), _jsx("span", { children: "Back to MohallaShop" })] }), _jsxs("div", { className: "sellersellerapplicationstatus__card-001", children: [_jsxs("div", { className: "sellersellerapplicationstatus__container-003", children: [_jsxs("div", { className: "sellersellerapplicationstatus__pill-001", children: [_jsx(IconFileText, { className: "sellersellerapplicationstatus__iconfiletext-001", size: 14 }), _jsx("span", { children: "Application Status Tracker" })] }), _jsx("h2", { className: "sellersellerapplicationstatus__heading-001", children: "Track Your Seller Application" }), _jsx("p", { className: "sellersellerapplicationstatus__copy-001", children: "Check verification status for your store on MohallaShop." })] }), _jsxs("div", { className: "sellersellerapplicationstatus__container-004", children: [!currentSeller && (_jsxs("form", { onSubmit: handleSearch, className: "sellersellerapplicationstatus__form-001", children: [_jsxs("div", { children: [_jsx("label", { className: "sellersellerapplicationstatus__field-label-001", children: "Registered Mobile Number" }), _jsxs("div", { className: "sellersellerapplicationstatus__card-002", children: [_jsx("span", { className: "sellersellerapplicationstatus__text-001", children: "+91" }), _jsx("input", { type: "tel", value: mobileQuery, onChange: (e) => setMobileQuery(e.target.value.replace(/\D/g, "")), maxLength: 10, placeholder: "Enter 10-digit number", className: "sellersellerapplicationstatus__form-field-001" })] })] }), _jsx("button", { type: "submit", disabled: isLoading, className: "sellersellerapplicationstatus__action-button-002", children: isLoading ? "Checking Status..." : "Find My Application" }), error && (_jsx("p", { className: "sellersellerapplicationstatus__copy-002", children: error }))] })), currentSeller && (_jsxs("div", { className: "sellersellerapplicationstatus__container-005", children: [_jsxs("div", { className: "sellersellerapplicationstatus__layout-001", children: [_jsxs("div", { className: "sellersellerapplicationstatus__container-006", children: [_jsx("h3", { className: "sellersellerapplicationstatus__heading-002", children: currentSeller.store_name || "My Store" }), _jsxs("div", { className: "sellersellerapplicationstatus__container-007", children: ["Owner: ", currentSeller.full_name || "Merchant", " \u00B7 +91 ", currentSeller.mobile] })] }), _jsx("span", { className: `sellersellerapplicationstatus__status-badge-001 ${status === "approved"
                                                        ? "sellersellerapplicationstatus__text-002"
                                                        : status === "draft"
                                                            ? "sellersellerapplicationstatus__text-003"
                                                            : "sellersellerapplicationstatus__text-004"}`, children: status === "approved"
                                                        ? "Approved & Active"
                                                        : status === "draft"
                                                            ? "Draft Application"
                                                            : "Under Review" })] }), status === "approved" ? (_jsxs("div", { className: "sellersellerapplicationstatus__container-008", children: [_jsx("div", { className: "sellersellerapplicationstatus__pill-002", children: _jsx(IconCheck, { className: "sellersellerapplicationstatus__iconcheck-001", size: 24 }) }), _jsx("h3", { className: "sellersellerapplicationstatus__heading-003", children: "Your Shop is Approved & Active" }), _jsx("p", { className: "sellersellerapplicationstatus__copy-003", children: "Your store is registered on MohallaShop. You can now manage your catalog, view orders and track daily payouts." }), _jsxs("button", { type: "button", onClick: handleOpenDash, className: "sellersellerapplicationstatus__action-button-003", children: [_jsx("span", { children: "Open Seller Dashboard" }), _jsx(IconArrowRight, { className: "sellersellerapplicationstatus__iconarrowright-001", size: 16 })] })] })) : status === "draft" ? (_jsxs("div", { className: "sellersellerapplicationstatus__container-008", children: [_jsx("div", { className: "sellersellerapplicationstatus__pill-003", children: _jsx(IconFileText, { className: "sellersellerapplicationstatus__iconfiletext-002", size: 24 }) }), _jsx("h3", { className: "sellersellerapplicationstatus__heading-003", children: "Application Incomplete" }), _jsxs("p", { className: "sellersellerapplicationstatus__copy-003", children: ["You are currently at step ", currentSeller.step_progress || 1, " of 9. Please complete all steps to submit for verification."] }), _jsxs("button", { type: "button", onClick: handleResume, className: "sellersellerapplicationstatus__action-button-003", children: [_jsxs("span", { children: ["Resume Registration (Step ", currentSeller.step_progress || 1, ")"] }), _jsx(IconArrowRight, { className: "sellersellerapplicationstatus__iconarrowright-001", size: 16 })] })] })) : (_jsxs("div", { children: [_jsx("h4", { className: "sellersellerapplicationstatus__heading-004", children: "Verification Timeline" }), _jsxs("div", { className: "sellersellerapplicationstatus__container-009", children: [_jsxs("div", { className: "sellersellerapplicationstatus__layout-002", children: [_jsx("div", { className: "sellersellerapplicationstatus__pill-004", children: _jsx(IconCheck, { className: "sellersellerapplicationstatus__iconcheck-002", size: 14 }) }), _jsxs("div", { children: [_jsx("div", { className: "sellersellerapplicationstatus__container-010", children: "Application Submitted" }), _jsx("div", { className: "sellersellerapplicationstatus__container-011", children: "All 9 steps submitted successfully." })] })] }), _jsxs("div", { className: "sellersellerapplicationstatus__layout-002", children: [_jsx("div", { className: "sellersellerapplicationstatus__pill-005", children: "2" }), _jsxs("div", { children: [_jsx("div", { className: "sellersellerapplicationstatus__container-012", children: "Document Verification (In Progress)" }), _jsx("div", { className: "sellersellerapplicationstatus__container-011", children: "Our compliance team is verifying Aadhaar, PAN & FSSAI details." })] })] }), _jsxs("div", { className: "sellersellerapplicationstatus__layout-002", children: [_jsx("div", { className: "sellersellerapplicationstatus__pill-006", children: "3" }), _jsxs("div", { children: [_jsx("div", { className: "sellersellerapplicationstatus__container-013", children: "Merchant Portal Activation" }), _jsx("div", { className: "sellersellerapplicationstatus__container-014", children: "Store catalog and order receipt system goes live." })] })] })] }), _jsxs("div", { className: "sellersellerapplicationstatus__container-015", children: [_jsxs("div", { className: "sellersellerapplicationstatus__layout-003", children: [_jsx(IconShieldCheck, { className: "sellersellerapplicationstatus__iconshieldcheck-001", size: 16 }), _jsx("span", { children: "Shop Access Gated by Admin KYC Verification" })] }), _jsx("p", { className: "sellersellerapplicationstatus__copy-004", children: "Your shop details and KYC documents have been submitted to the Admin Control Center for compliance verification. Once approved by Admin, access is granted." }), checkNotice && (_jsx("div", { className: "sellersellerapplicationstatus__card-003", children: checkNotice })), _jsx("button", { type: "button", onClick: handleRefreshStatus, disabled: checkingApproval, className: "sellersellerapplicationstatus__action-button-004", children: checkingApproval ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "sellersellerapplicationstatus__status-badge-002" }), _jsx("span", { children: "Checking Approval Status..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "\uD83D\uDD04" }), _jsx("span", { children: "Check Verification Status" })] })) })] })] }))] }))] })] })] }) }));
};
export default SellerApplicationStatus;
