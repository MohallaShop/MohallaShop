import React from "react";
import { ShieldAlert, Phone, Mail, RefreshCw, LogOut, LifeBuoy } from "lucide-react";
import type { Rider } from "@/types/rider";

interface RiderSuspendedProps {
  rider: Rider;
  onRefresh: () => void;
  onLogout: () => void;
  refreshing?: boolean;
}

/**
 * Shown when delivery_partners.status is suspended / blocked / inactive.
 * Sourced from the backend on every /rider/me call — no local override.
 */
export const RiderSuspended: React.FC<RiderSuspendedProps> = ({
  rider,
  onRefresh,
  onLogout,
  refreshing = false,
}) => {
  return (
    <div className="rider-minimum-height-screen rider-background-hex-f6f4ff rider-text-color-hex-1e1b4b rider-display-flex rider-flex-direction-column">
      <header className="rider-border-bottom-width-default rider-style-border-hex-e7e2fa rider-background-white-80 rider-style-backdrop-blur rider-padding-inline-4 rider-padding-block-3">
        <div className="rider-maximum-width-md rider-margin-inline-auto rider-display-flex rider-align-items-center rider-justify-content-between">
          <span className="rider-font-size--2d736d rider-font-weight-black rider-letter-spacing-tight rider-text-color-hex-3b1e8f">
            Mohalla<span className="rider-text-color-hex-c8951a">Rider</span>
          </span>
          <span className="rider-font-size--70785d rider-font-weight-bold rider-text-transform-uppercase rider-letter-spacing-wider rider-text-color-hex-6b5aa6">
            Partner ID: MHL-RDR-{String(rider.id).padStart(4, "0")}
          </span>
        </div>
      </header>

      <main className="rider-flex-1 rider-width-full rider-maximum-width-md rider-margin-inline-auto rider-padding-inline-4 rider-padding-block-8 rider-children-space-block-4">
        <div className="rider-background-white rider-border-width-default rider-style-border-hex-ead9c0 rider-border-radius- rider-padding-6 rider-text-align- rider-box-shadow--2d736d">
          <div className="rider-width-16 rider-height-16 rider-border-radius--32786c rider-background-hex-fdf3e0 rider-text-color-hex-c8951a rider-margin-inline-auto rider-display-flex rider-align-items-center rider-justify-content-center">
            <ShieldAlert className="rider-width-8 rider-height-8" />
          </div>
          <h1 className="rider-margin-top-4 rider-text-color-xl rider-font-weight-black rider-text-color-hex-2a1b5e">Account Paused</h1>
          <p className="rider-margin-top-1 rider-font-size- rider-text-color-hex-5b5486 rider-line-height-relaxed">
            Your delivery partner account is currently <strong className="rider-text-transform-uppercase">{rider.status}</strong>.
            You cannot receive or accept delivery orders until the MohallaShop fleet team reactivates it.
          </p>
          <div className="rider-margin-top-4 rider-padding-3 rider-border-radius--32786c rider-background-hex-f6f4ff rider-border-width-default rider-style-border-hex-e7e2fa rider-text-align--656674 rider-font-size- rider-children-space-block-1-5">
            <div className="rider-display-flex rider-justify-content-between">
              <span className="rider-text-color-hex-6b5aa6">Registered mobile</span>
              <span className="rider-font-family- rider-font-weight-bold">+91 {rider.phone.replace(/[^0-9]/g, "").slice(-10)}</span>
            </div>
            <div className="rider-display-flex rider-justify-content-between">
              <span className="rider-text-color-hex-6b5aa6">City</span>
              <span className="rider-font-weight-semibold">{rider.city}</span>
            </div>
            <div className="rider-display-flex rider-justify-content-between">
              <span className="rider-text-color-hex-6b5aa6">KYC status</span>
              <span className="rider-font-weight-semibold rider-text-transform-uppercase">{rider.kyc_status}</span>
            </div>
          </div>
        </div>

        <div className="rider-background-white rider-border-width-default rider-style-border-hex-e7e2fa rider-border-radius- rider-padding-5 rider-box-shadow--2d736d rider-children-space-block-3">
          <h2 className="rider-font-size- rider-font-weight-black rider-text-transform-uppercase rider-letter-spacing-wider rider-text-color-hex-3b1e8f rider-display-flex rider-align-items-center rider-gap-1-5">
            <LifeBuoy className="rider-width-4 rider-height-4" /> Need help?
          </h2>
          <p className="rider-font-size- rider-text-color-hex-5b5486">
            Contact the fleet support team with your Partner ID and we will review your account.
          </p>
          <div className="rider-display-grid rider-grid-columns-2 rider-gap-2">
            <a
              href="tel:+919826012345"
              className="rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-padding-block-2-5 rider-border-radius--2d786c rider-background-hex-3b1e8f rider-text-color-white rider-font-size- rider-font-weight-bold"
            >
              <Phone className="rider-width-3-5 rider-height-3-5" /> Call support
            </a>
            <a
              href="mailto:support@mohallashop.in"
              className="rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-padding-block-2-5 rider-border-radius--2d786c rider-background-hex-fdf3e0 rider-text-color-hex-8a6410 rider-border-width-default rider-style-border-hex-ead9c0 rider-font-size- rider-font-weight-bold"
            >
              <Mail className="rider-width-3-5 rider-height-3-5" /> Email
            </a>
          </div>
        </div>

        <div className="rider-display-grid rider-grid-columns-2 rider-gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-padding-block-3 rider-border-radius--2d786c rider-background-white rider-border-width-default rider-style-border-hex-e7e2fa rider-text-color-hex-3b1e8f rider-font-size- rider-font-weight-bold rider-disabled-opacity-60"
          >
            <RefreshCw className={`rider-width-3-5 rider-height-3-5 ${refreshing ? "animate-spin" : ""}`} /> Refresh status
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-padding-block-3 rider-border-radius--2d786c rider-background-hex-f6f4ff rider-border-width-default rider-style-border-hex-e7e2fa rider-text-color-hex-5b5486 rider-font-size- rider-font-weight-bold"
          >
            <LogOut className="rider-width-3-5 rider-height-3-5" /> Log out
          </button>
        </div>
      </main>
    </div>
  );
};

export default RiderSuspended;
