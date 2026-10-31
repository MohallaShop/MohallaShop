import React, { useState } from "react";
import type { Seller } from "@/types/seller";
import { fetchSellerApplication, checkSellerStatus } from "@/lib/sellerApi";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconAlertCircle,
  IconClock,
  IconFileText,
  IconBuilding,
  IconShieldCheck,
} from "./SellerIcons";

interface SellerApplicationStatusProps {
  seller?: Seller | null;
  onContinueRegistration?: () => void;
  onResumeRegistration?: (step: number) => void;
  onGoToDashboard?: () => void;
  onOpenDashboard?: () => void;
  onLogout?: () => void;
  onBack?: () => void;
  onBackToStore?: () => void;
}

export const SellerApplicationStatus: React.FC<SellerApplicationStatusProps> = ({
  seller: initialSeller,
  onContinueRegistration,
  onResumeRegistration,
  onGoToDashboard,
  onOpenDashboard,
  onLogout,
  onBack,
  onBackToStore,
}) => {
  const [mobileQuery, setMobileQuery] = useState(initialSeller?.mobile || "");
  const [currentSeller, setCurrentSeller] = useState<Seller | null>(initialSeller || null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkingApproval, setCheckingApproval] = useState(false);
  const [checkNotice, setCheckNotice] = useState<string | null>(null);

  const handleBack = onBack || onBackToStore || (() => {});
  const handleOpenDash = onGoToDashboard || onOpenDashboard || (() => {});
  const handleResume = onContinueRegistration || (() => onResumeRegistration?.(currentSeller?.step_progress || 1));

  const handleRefreshStatus = async () => {
    if (!currentSeller?.id) return;
    setCheckingApproval(true);
    setCheckNotice(null);
    try {
      const res = await checkSellerStatus(currentSeller.id);
      if (res.seller) {
        setCurrentSeller(res.seller);
        if (res.seller.status === "approved") {
          setCheckNotice("Shop verified and approved by Admin! Opening dashboard...");
          setTimeout(() => handleOpenDash(), 1000);
        } else {
          setCheckNotice(`Status: ${res.seller.status.replace(/_/g, " ").toUpperCase()}. Awaiting Admin verification.`);
        }
      }
    } catch {
      setCheckNotice("Could not reach server to refresh status. Please try again.");
    } finally {
      setCheckingApproval(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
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
      } else {
        setError("No registration found for this mobile number.");
      }
    } catch {
      setError("No registration found for this mobile number. You can start a new application.");
    } finally {
      setIsLoading(false);
    }
  };

  const status = currentSeller?.status || "under_review";

  return (
    <div className="seller-sizing-min-h-screen seller-type-bg-f8fafc seller-color-text-0f172a seller-type-font-sans seller-type-antialiased seller-spacing-py-8 seller-spacing-px-3 seller-sm-spacing-px-6">
      <div className="seller-sizing-max-w-xl seller-spacing-mx-auto">
        <button
          type="button"
          onClick={handleBack}
          className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-3 seller-spacing-py-1-5 seller-surface-rounded-lg seller-type-bg-white seller-surface-border seller-color-border-cbd5e1 seller-type-text-xs seller-type-font-semibold seller-color-text-475569 seller-hover-type-bg-f8fafc seller-interaction-transition-colors seller-spacing-mb-5 seller-interaction-cursor-pointer"
        >
          <IconArrowLeft className="seller-sizing-w-3-5 seller-sizing-h-3-5" size={14} />
          <span>Back to MohallaShop</span>
        </button>

        <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-e2e8f0 seller-surface-shadow-xs seller-layout-overflow-hidden">
          {/* Header */}
          <div className="seller-spacing-p-5 seller-sm-spacing-p-6 seller-type-bg-0f172a seller-color-text-white">
            <div className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-full seller-type-bg-white-10 seller-type-text-xs seller-type-font-medium seller-spacing-mb-2">
              <IconFileText className="seller-sizing-w-3-5 seller-sizing-h-3-5 seller-color-text-16a34a" size={14} />
              <span>Application Status Tracker</span>
            </div>
            <h2 className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-bold">Track Your Seller Application</h2>
            <p className="seller-type-text-xs seller-color-text-slate-300 seller-spacing-mt-1">
              Check verification status for your store on MohallaShop.
            </p>
          </div>

          <div className="seller-spacing-p-5 seller-sm-spacing-p-6">
            {/* Search if no seller loaded */}
            {!currentSeller && (
              <form onSubmit={handleSearch} className="seller-spacing-space-y-4">
                <div>
                  <label className="seller-type-text-xs seller-type-font-semibold seller-color-text-334155 seller-layout-block seller-spacing-mb-1-5">
                    Registered Mobile Number
                  </label>
                  <div className="seller-layout-flex seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-within-color-border-16a34a seller-layout-overflow-hidden seller-type-bg-white">
                    <span className="seller-spacing-px-3-5 seller-spacing-py-2-5 seller-type-bg-f8fafc seller-type-text-xs seller-type-font-semibold seller-color-text-64748b seller-color-border-r seller-color-border-cbd5e1 seller-layout-flex seller-layout-items-center">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={mobileQuery}
                      onChange={(e) => setMobileQuery(e.target.value.replace(/\D/g, ""))}
                      maxLength={10}
                      placeholder="Enter 10-digit number"
                      className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-sm seller-color-text-0f172a seller-focus-surface-outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="seller-sizing-w-full seller-sizing-h-11 seller-surface-rounded-xl seller-type-bg-gradient-to-r seller-utility-from-7c3aed seller-utility-to-5b21f5 seller-hover-utility-from-6d28d9 seller-hover-utility-to-4c1d95 seller-color-text-white seller-type-font-semibold seller-type-text-xs seller-sm-type-text-sm seller-interaction-transition-all seller-surface-shadow-md seller-surface-shadow-5b21f5-20 seller-interaction-cursor-pointer"
                >
                  {isLoading ? "Checking Status..." : "Find My Application"}
                </button>

                {error && (
                  <p className="seller-type-text-xs seller-color-text-red-600 seller-type-bg-red-50 seller-spacing-p-3 seller-surface-rounded-xl seller-surface-border seller-color-border-red-200">
                    {error}
                  </p>
                )}
              </form>
            )}

            {currentSeller && (
              <div className="seller-spacing-space-y-5">
                {/* Store Profile Card */}
                <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-rounded-xl seller-type-bg-f8fafc seller-surface-border seller-color-border-e2e8f0">
                  <div className="seller-sizing-min-w-0">
                    <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-0f172a seller-type-truncate">
                      {currentSeller.store_name || "My Store"}
                    </h3>
                    <div className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-0-5 seller-type-truncate">
                      Owner: {currentSeller.full_name || "Merchant"} · +91 {currentSeller.mobile}
                    </div>
                  </div>

                  <span
                    className={`seller-type-text-xs seller-type-font-semibold seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-full seller-layout-shrink-0 ${
                      status === "approved"
                        ? "seller-type-bg-dcfce7 seller-color-text-15803d"
                        : status === "draft"
                        ? "seller-type-bg-fef3c7 seller-color-text-b45309"
                        : "seller-type-bg-eff6ff seller-color-text-1d4ed8"
                    }`}
                  >
                    {status === "approved"
                      ? "Approved & Active"
                      : status === "draft"
                      ? "Draft Application"
                      : "Under Review"}
                  </span>
                </div>

                {/* Status Views */}
                {status === "approved" ? (
                  <div className="seller-color-text-center seller-spacing-py-5">
                    <div className="seller-sizing-w-12 seller-sizing-h-12 seller-surface-rounded-full seller-type-bg-dcfce7 seller-color-text-16a34a seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-mx-auto seller-spacing-mb-3">
                      <IconCheck className="seller-sizing-w-6 seller-sizing-h-6" size={24} />
                    </div>
                    <h3 className="seller-type-text-lg seller-type-font-bold seller-color-text-0f172a">
                      Your Shop is Approved & Active
                    </h3>
                    <p className="seller-type-text-xs seller-sm-type-text-sm seller-color-text-64748b seller-spacing-mt-1-5 seller-sizing-max-w-sm seller-spacing-mx-auto">
                      Your store is registered on MohallaShop. You can now manage your catalog, view orders and track daily payouts.
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenDash}
                      className="seller-spacing-mt-5 seller-spacing-px-6 seller-spacing-py-2-5 seller-surface-rounded-xl seller-type-bg-gradient-to-r seller-utility-from-7c3aed seller-utility-to-5b21f5 seller-hover-utility-from-6d28d9 seller-hover-utility-to-4c1d95 seller-color-text-white seller-type-font-semibold seller-type-text-xs seller-sm-type-text-sm seller-surface-shadow-md seller-surface-shadow-5b21f5-20 seller-interaction-transition-all seller-interaction-cursor-pointer seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-2"
                    >
                      <span>Open Seller Dashboard</span>
                      <IconArrowRight className="seller-sizing-w-4 seller-sizing-h-4" size={16} />
                    </button>
                  </div>
                ) : status === "draft" ? (
                  <div className="seller-color-text-center seller-spacing-py-5">
                    <div className="seller-sizing-w-12 seller-sizing-h-12 seller-surface-rounded-full seller-type-bg-fef3c7 seller-color-text-b45309 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-mx-auto seller-spacing-mb-3">
                      <IconFileText className="seller-sizing-w-6 seller-sizing-h-6" size={24} />
                    </div>
                    <h3 className="seller-type-text-lg seller-type-font-bold seller-color-text-0f172a">Application Incomplete</h3>
                    <p className="seller-type-text-xs seller-sm-type-text-sm seller-color-text-64748b seller-spacing-mt-1-5 seller-sizing-max-w-sm seller-spacing-mx-auto">
                      You are currently at step {currentSeller.step_progress || 1} of 9. Please complete all steps to submit for verification.
                    </p>
                    <button
                      type="button"
                      onClick={handleResume}
                      className="seller-spacing-mt-5 seller-spacing-px-6 seller-spacing-py-2-5 seller-surface-rounded-xl seller-type-bg-gradient-to-r seller-utility-from-7c3aed seller-utility-to-5b21f5 seller-hover-utility-from-6d28d9 seller-hover-utility-to-4c1d95 seller-color-text-white seller-type-font-semibold seller-type-text-xs seller-sm-type-text-sm seller-surface-shadow-md seller-surface-shadow-5b21f5-20 seller-interaction-transition-all seller-interaction-cursor-pointer seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-2"
                    >
                      <span>Resume Registration (Step {currentSeller.step_progress || 1})</span>
                      <IconArrowRight className="seller-sizing-w-4 seller-sizing-h-4" size={16} />
                    </button>
                  </div>
                ) : (
                  <div>
                    <h4 className="seller-type-font-semibold seller-type-text-xs seller-type-uppercase seller-type-tracking-wider seller-color-text-64748b seller-spacing-mb-3">
                      Verification Timeline
                    </h4>

                    <div className="seller-spacing-space-y-3">
                      <div className="seller-layout-flex seller-layout-items-start seller-spacing-gap-3">
                        <div className="seller-sizing-w-6 seller-sizing-h-6 seller-surface-rounded-full seller-type-bg-emerald-100 seller-color-text-emerald-700 seller-type-font-bold seller-type-text-xs seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0 seller-spacing-mt-0-5">
                          <IconCheck className="seller-sizing-w-3-5 seller-sizing-h-3-5 seller-color-text-emerald-700" size={14} />
                        </div>
                        <div>
                          <div className="seller-type-text-xs seller-type-font-semibold seller-color-text-0f172a">Application Submitted</div>
                          <div className="seller-color-text-11px seller-color-text-64748b">All 9 steps submitted successfully.</div>
                        </div>
                      </div>

                      <div className="seller-layout-flex seller-layout-items-start seller-spacing-gap-3">
                        <div className="seller-sizing-w-6 seller-sizing-h-6 seller-surface-rounded-full seller-type-bg-ede9fe seller-color-text-5b21f5 seller-type-font-bold seller-type-text-xs seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0 seller-spacing-mt-0-5">
                          2
                        </div>
                        <div>
                          <div className="seller-type-text-xs seller-type-font-semibold seller-color-text-5b21f5">Document Verification (In Progress)</div>
                          <div className="seller-color-text-11px seller-color-text-64748b">Our compliance team is verifying Aadhaar, PAN & FSSAI details.</div>
                        </div>
                      </div>

                      <div className="seller-layout-flex seller-layout-items-start seller-spacing-gap-3">
                        <div className="seller-sizing-w-6 seller-sizing-h-6 seller-surface-rounded-full seller-type-bg-f1f5f9 seller-color-text-94a3b8 seller-type-font-bold seller-type-text-xs seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0 seller-spacing-mt-0-5">
                          3
                        </div>
                        <div>
                          <div className="seller-type-text-xs seller-type-font-semibold seller-color-text-94a3b8">Merchant Portal Activation</div>
                          <div className="seller-color-text-11px seller-color-text-94a3b8">Store catalog and order receipt system goes live.</div>
                        </div>
                      </div>
                    </div>

                    <div className="seller-spacing-mt-6 seller-spacing-p-4 seller-surface-rounded-xl seller-type-bg-f8f7ff seller-surface-border seller-color-border-ddd6fe seller-color-text-center">
                      <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-gap-2 seller-type-text-xs seller-color-text-5b21f5 seller-type-font-semibold seller-spacing-mb-2">
                        <IconShieldCheck className="seller-sizing-w-4 seller-sizing-h-4 seller-color-text-5b21f5" size={16} />
                        <span>Shop Access Gated by Admin KYC Verification</span>
                      </div>
                      <p className="seller-type-text-xs seller-color-text-64748b seller-sizing-max-w-sm seller-spacing-mx-auto seller-type-leading-relaxed">
                        Your shop details and KYC documents have been submitted to the Admin Control Center for compliance verification. Once approved by Admin, access is granted.
                      </p>
                      {checkNotice && (
                        <div className="seller-spacing-my-2-5 seller-spacing-p-2 seller-surface-rounded-lg seller-type-bg-white seller-surface-border seller-color-border-ddd6fe seller-type-text-xs seller-type-font-semibold seller-color-text-5b21f5">
                          {checkNotice}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={handleRefreshStatus}
                        disabled={checkingApproval}
                        className="seller-spacing-mt-3 seller-spacing-px-4 seller-spacing-py-2-5 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-disabled-effect-opacity-50 seller-color-text-white seller-type-font-semibold seller-type-text-xs seller-interaction-transition-colors seller-interaction-cursor-pointer seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-2 seller-surface-shadow-xs"
                      >
                        {checkingApproval ? (
                          <>
                            <span className="seller-sizing-w-3-5 seller-sizing-h-3-5 seller-surface-border-2 seller-color-border-white-30 seller-color-border-t-white seller-surface-rounded-full seller-interaction-animate-spin" />
                            <span>Checking Approval Status...</span>
                          </>
                        ) : (
                          <>
                            <span>🔄</span>
                            <span>Check Verification Status</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerApplicationStatus;
