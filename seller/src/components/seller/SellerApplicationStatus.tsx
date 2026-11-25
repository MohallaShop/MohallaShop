import React, { useState } from "react";
import type { Seller } from "@seller/types/seller";
import { fetchSellerApplication, checkSellerStatus } from "@seller/lib/sellerApi";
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
    <div className="sellersellerapplicationstatus__container-001">
      <div className="sellersellerapplicationstatus__container-002">
        <button
          type="button"
          onClick={handleBack}
          className="sellersellerapplicationstatus__action-button-001"
        >
          <IconArrowLeft className="sellersellerapplicationstatus__iconarrowleft-001" size={14} />
          <span>Back to MohallaShop</span>
        </button>

        <div className="sellersellerapplicationstatus__card-001">
          {/* Header */}
          <div className="sellersellerapplicationstatus__container-003">
            <div className="sellersellerapplicationstatus__pill-001">
              <IconFileText className="sellersellerapplicationstatus__iconfiletext-001" size={14} />
              <span>Application Status Tracker</span>
            </div>
            <h2 className="sellersellerapplicationstatus__heading-001">Track Your Seller Application</h2>
            <p className="sellersellerapplicationstatus__copy-001">
              Check verification status for your store on MohallaShop.
            </p>
          </div>

          <div className="sellersellerapplicationstatus__container-004">
            {/* Search if no seller loaded */}
            {!currentSeller && (
              <form onSubmit={handleSearch} className="sellersellerapplicationstatus__form-001">
                <div>
                  <label className="sellersellerapplicationstatus__field-label-001">
                    Registered Mobile Number
                  </label>
                  <div className="sellersellerapplicationstatus__card-002">
                    <span className="sellersellerapplicationstatus__text-001">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={mobileQuery}
                      onChange={(e) => setMobileQuery(e.target.value.replace(/\D/g, ""))}
                      maxLength={10}
                      placeholder="Enter 10-digit number"
                      className="sellersellerapplicationstatus__form-field-001"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="sellersellerapplicationstatus__action-button-002"
                >
                  {isLoading ? "Checking Status..." : "Find My Application"}
                </button>

                {error && (
                  <p className="sellersellerapplicationstatus__copy-002">
                    {error}
                  </p>
                )}
              </form>
            )}

            {currentSeller && (
              <div className="sellersellerapplicationstatus__container-005">
                {/* Store Profile Card */}
                <div className="sellersellerapplicationstatus__layout-001">
                  <div className="sellersellerapplicationstatus__container-006">
                    <h3 className="sellersellerapplicationstatus__heading-002">
                      {currentSeller.store_name || "My Store"}
                    </h3>
                    <div className="sellersellerapplicationstatus__container-007">
                      Owner: {currentSeller.full_name || "Merchant"} · +91 {currentSeller.mobile}
                    </div>
                  </div>

                  <span
                    className={`sellersellerapplicationstatus__status-badge-001 ${
                      status === "approved"
                        ? "sellersellerapplicationstatus__text-002"
                        : status === "draft"
                        ? "sellersellerapplicationstatus__text-003"
                        : "sellersellerapplicationstatus__text-004"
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
                  <div className="sellersellerapplicationstatus__container-008">
                    <div className="sellersellerapplicationstatus__pill-002">
                      <IconCheck className="sellersellerapplicationstatus__iconcheck-001" size={24} />
                    </div>
                    <h3 className="sellersellerapplicationstatus__heading-003">
                      Your Shop is Approved & Active
                    </h3>
                    <p className="sellersellerapplicationstatus__copy-003">
                      Your store is registered on MohallaShop. You can now manage your catalog, view orders and track daily payouts.
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenDash}
                      className="sellersellerapplicationstatus__action-button-003"
                    >
                      <span>Open Seller Dashboard</span>
                      <IconArrowRight className="sellersellerapplicationstatus__iconarrowright-001" size={16} />
                    </button>
                  </div>
                ) : status === "draft" ? (
                  <div className="sellersellerapplicationstatus__container-008">
                    <div className="sellersellerapplicationstatus__pill-003">
                      <IconFileText className="sellersellerapplicationstatus__iconfiletext-002" size={24} />
                    </div>
                    <h3 className="sellersellerapplicationstatus__heading-003">Application Incomplete</h3>
                    <p className="sellersellerapplicationstatus__copy-003">
                      You are currently at step {currentSeller.step_progress || 1} of 9. Please complete all steps to submit for verification.
                    </p>
                    <button
                      type="button"
                      onClick={handleResume}
                      className="sellersellerapplicationstatus__action-button-003"
                    >
                      <span>Resume Registration (Step {currentSeller.step_progress || 1})</span>
                      <IconArrowRight className="sellersellerapplicationstatus__iconarrowright-001" size={16} />
                    </button>
                  </div>
                ) : (
                  <div>
                    <h4 className="sellersellerapplicationstatus__heading-004">
                      Verification Timeline
                    </h4>

                    <div className="sellersellerapplicationstatus__container-009">
                      <div className="sellersellerapplicationstatus__layout-002">
                        <div className="sellersellerapplicationstatus__pill-004">
                          <IconCheck className="sellersellerapplicationstatus__iconcheck-002" size={14} />
                        </div>
                        <div>
                          <div className="sellersellerapplicationstatus__container-010">Application Submitted</div>
                          <div className="sellersellerapplicationstatus__container-011">All 9 steps submitted successfully.</div>
                        </div>
                      </div>

                      <div className="sellersellerapplicationstatus__layout-002">
                        <div className="sellersellerapplicationstatus__pill-005">
                          2
                        </div>
                        <div>
                          <div className="sellersellerapplicationstatus__container-012">Document Verification (In Progress)</div>
                          <div className="sellersellerapplicationstatus__container-011">Our compliance team is verifying Aadhaar, PAN & FSSAI details.</div>
                        </div>
                      </div>

                      <div className="sellersellerapplicationstatus__layout-002">
                        <div className="sellersellerapplicationstatus__pill-006">
                          3
                        </div>
                        <div>
                          <div className="sellersellerapplicationstatus__container-013">Merchant Portal Activation</div>
                          <div className="sellersellerapplicationstatus__container-014">Store catalog and order receipt system goes live.</div>
                        </div>
                      </div>
                    </div>

                    <div className="sellersellerapplicationstatus__container-015">
                      <div className="sellersellerapplicationstatus__layout-003">
                        <IconShieldCheck className="sellersellerapplicationstatus__iconshieldcheck-001" size={16} />
                        <span>Shop Access Gated by Admin KYC Verification</span>
                      </div>
                      <p className="sellersellerapplicationstatus__copy-004">
                        Your shop details and KYC documents have been submitted to the Admin Control Center for compliance verification. Once approved by Admin, access is granted.
                      </p>
                      {checkNotice && (
                        <div className="sellersellerapplicationstatus__card-003">
                          {checkNotice}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={handleRefreshStatus}
                        disabled={checkingApproval}
                        className="sellersellerapplicationstatus__action-button-004"
                      >
                        {checkingApproval ? (
                          <>
                            <span className="sellersellerapplicationstatus__status-badge-002" />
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
