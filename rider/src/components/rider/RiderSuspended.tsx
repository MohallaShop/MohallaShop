import React from "react";
import { ShieldAlert, Phone, Mail, RefreshCw, LogOut, LifeBuoy } from "lucide-react";
import type { Rider } from "@rider/types/rider";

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
    <div className="riderridersuspended__layout-001">
      <header className="riderridersuspended__header-001">
        <div className="riderridersuspended__layout-002">
          <span className="riderridersuspended__text-001">
            Mohalla<span className="riderridersuspended__text-002">Rider</span>
          </span>
          <span className="riderridersuspended__text-003">
            Partner ID: MHL-RDR-{String(rider.id).padStart(4, "0")}
          </span>
        </div>
      </header>

      <main className="riderridersuspended__main-001">
        <div className="riderridersuspended__card-001">
          <div className="riderridersuspended__layout-003">
            <ShieldAlert className="riderridersuspended__shieldalert-001" />
          </div>
          <h1 className="riderridersuspended__heading-001">Account Paused</h1>
          <p className="riderridersuspended__copy-001">
            Your delivery partner account is currently <strong className="riderridersuspended__strong-001">{rider.status}</strong>.
            You cannot receive or accept delivery orders until the MohallaShop fleet team reactivates it.
          </p>
          <div className="riderridersuspended__container-001">
            <div className="riderridersuspended__layout-004">
              <span className="riderridersuspended__text-004">Registered mobile</span>
              <span className="riderridersuspended__text-005">+91 {rider.phone.replace(/[^0-9]/g, "").slice(-10)}</span>
            </div>
            <div className="riderridersuspended__layout-004">
              <span className="riderridersuspended__text-004">City</span>
              <span className="riderridersuspended__text-006">{rider.city}</span>
            </div>
            <div className="riderridersuspended__layout-004">
              <span className="riderridersuspended__text-004">KYC status</span>
              <span className="riderridersuspended__text-007">{rider.kyc_status}</span>
            </div>
          </div>
        </div>

        <div className="riderridersuspended__card-002">
          <h2 className="riderridersuspended__heading-002">
            <LifeBuoy className="riderridersuspended__lifebuoy-001" /> Need help?
          </h2>
          <p className="riderridersuspended__copy-002">
            Contact the fleet support team with your Partner ID and we will review your account.
          </p>
          <div className="riderridersuspended__grid-001">
            <a
              href="tel:+919826012345"
              className="riderridersuspended__layout-005"
            >
              <Phone className="riderridersuspended__phone-001" /> Call support
            </a>
            <a
              href="mailto:support@mohallashop.in"
              className="riderridersuspended__layout-006"
            >
              <Mail className="riderridersuspended__mail-001" /> Email
            </a>
          </div>
        </div>

        <div className="riderridersuspended__grid-001">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="riderridersuspended__action-button-001"
          >
            <RefreshCw className={`riderridersuspended__refreshcw-001 ${refreshing ? "riderridersuspended__refreshcw-002" : ""}`} /> Refresh status
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="riderridersuspended__action-button-002"
          >
            <LogOut className="riderridersuspended__logout-001" /> Log out
          </button>
        </div>
      </main>
    </div>
  );
};

export default RiderSuspended;
