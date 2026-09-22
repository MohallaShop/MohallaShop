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
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans antialiased py-8 px-3 sm:px-6">
      <div className="max-w-xl mx-auto">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] transition-colors mb-5 cursor-pointer"
        >
          <IconArrowLeft className="w-3.5 h-3.5" size={14} />
          <span>Back to MohallaShop</span>
        </button>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
          {/* Header */}
          <div className="p-5 sm:p-6 bg-[#0F172A] text-white">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-xs font-medium mb-2">
              <IconFileText className="w-3.5 h-3.5 text-[#16A34A]" size={14} />
              <span>Application Status Tracker</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">Track Your Seller Application</h2>
            <p className="text-xs text-slate-300 mt-1">
              Check verification status for your store on MohallaShop.
            </p>
          </div>

          <div className="p-5 sm:p-6">
            {/* Search if no seller loaded */}
            {!currentSeller && (
              <form onSubmit={handleSearch} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#334155] block mb-1.5">
                    Registered Mobile Number
                  </label>
                  <div className="flex rounded-xl border border-[#CBD5E1] focus-within:border-[#16A34A] overflow-hidden bg-white">
                    <span className="px-3.5 py-2.5 bg-[#F8FAFC] text-xs font-semibold text-[#64748B] border-r border-[#CBD5E1] flex items-center">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={mobileQuery}
                      onChange={(e) => setMobileQuery(e.target.value.replace(/\D/g, ""))}
                      maxLength={10}
                      placeholder="Enter 10-digit number"
                      className="w-full px-3.5 py-2 text-sm text-[#0F172A] focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] hover:from-[#6D28D9] hover:to-[#4C1D95] text-white font-semibold text-xs sm:text-sm transition-all shadow-md shadow-[#5B21F5]/20 cursor-pointer"
                >
                  {isLoading ? "Checking Status..." : "Find My Application"}
                </button>

                {error && (
                  <p className="text-xs text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">
                    {error}
                  </p>
                )}
              </form>
            )}

            {currentSeller && (
              <div className="space-y-5">
                {/* Store Profile Card */}
                <div className="flex items-center justify-between p-3.5 sm:p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-[#0F172A] truncate">
                      {currentSeller.store_name || "My Store"}
                    </h3>
                    <div className="text-xs text-[#64748B] mt-0.5 truncate">
                      Owner: {currentSeller.full_name || "Merchant"} · +91 {currentSeller.mobile}
                    </div>
                  </div>

                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                      status === "approved"
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : status === "draft"
                        ? "bg-[#FEF3C7] text-[#B45309]"
                        : "bg-[#EFF6FF] text-[#1D4ED8]"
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
                  <div className="text-center py-5">
                    <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto mb-3">
                      <IconCheck className="w-6 h-6" size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-[#0F172A]">
                      Your Shop is Approved & Active
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B] mt-1.5 max-w-sm mx-auto">
                      Your store is registered on MohallaShop. You can now manage your catalog, view orders and track daily payouts.
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenDash}
                      className="mt-5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] hover:from-[#6D28D9] hover:to-[#4C1D95] text-white font-semibold text-xs sm:text-sm shadow-md shadow-[#5B21F5]/20 transition-all cursor-pointer inline-flex items-center gap-2"
                    >
                      <span>Open Seller Dashboard</span>
                      <IconArrowRight className="w-4 h-4" size={16} />
                    </button>
                  </div>
                ) : status === "draft" ? (
                  <div className="text-center py-5">
                    <div className="w-12 h-12 rounded-full bg-[#FEF3C7] text-[#B45309] flex items-center justify-center mx-auto mb-3">
                      <IconFileText className="w-6 h-6" size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-[#0F172A]">Application Incomplete</h3>
                    <p className="text-xs sm:text-sm text-[#64748B] mt-1.5 max-w-sm mx-auto">
                      You are currently at step {currentSeller.step_progress || 1} of 9. Please complete all steps to submit for verification.
                    </p>
                    <button
                      type="button"
                      onClick={handleResume}
                      className="mt-5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] hover:from-[#6D28D9] hover:to-[#4C1D95] text-white font-semibold text-xs sm:text-sm shadow-md shadow-[#5B21F5]/20 transition-all cursor-pointer inline-flex items-center gap-2"
                    >
                      <span>Resume Registration (Step {currentSeller.step_progress || 1})</span>
                      <IconArrowRight className="w-4 h-4" size={16} />
                    </button>
                  </div>
                ) : (
                  <div>
                    <h4 className="font-semibold text-xs uppercase tracking-wider text-[#64748B] mb-3">
                      Verification Timeline
                    </h4>

                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          <IconCheck className="w-3.5 h-3.5 text-emerald-700" size={14} />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-[#0F172A]">Application Submitted</div>
                          <div className="text-[11px] text-[#64748B]">All 9 steps submitted successfully.</div>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-[#EDE9FE] text-[#5B21F5] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          2
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-[#5B21F5]">Document Verification (In Progress)</div>
                          <div className="text-[11px] text-[#64748B]">Our compliance team is verifying Aadhaar, PAN & FSSAI details.</div>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-[#F1F5F9] text-[#94A3B8] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          3
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-[#94A3B8]">Merchant Portal Activation</div>
                          <div className="text-[11px] text-[#94A3B8]">Store catalog and order receipt system goes live.</div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 p-4 rounded-xl bg-[#F8F7FF] border border-[#DDD6FE] text-center">
                      <div className="flex items-center justify-center gap-2 text-xs text-[#5B21F5] font-semibold mb-2">
                        <IconShieldCheck className="w-4 h-4 text-[#5B21F5]" size={16} />
                        <span>Shop Access Gated by Admin KYC Verification</span>
                      </div>
                      <p className="text-xs text-[#64748B] max-w-sm mx-auto leading-relaxed">
                        Your shop details and KYC documents have been submitted to the Admin Control Center for compliance verification. Once approved by Admin, access is granted.
                      </p>
                      {checkNotice && (
                        <div className="my-2.5 p-2 rounded-lg bg-white border border-[#DDD6FE] text-xs font-semibold text-[#5B21F5]">
                          {checkNotice}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={handleRefreshStatus}
                        disabled={checkingApproval}
                        className="mt-3 px-4 py-2.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] disabled:opacity-50 text-white font-semibold text-xs transition-colors cursor-pointer inline-flex items-center gap-2 shadow-xs"
                      >
                        {checkingApproval ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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
