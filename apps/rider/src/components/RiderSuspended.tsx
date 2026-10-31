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
    <div className="min-h-screen bg-[#F6F4FF] text-[#1E1B4B] flex flex-col">
      <header className="border-b border-[#E7E2FA] bg-white/80 backdrop-blur px-4 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <span className="text-sm font-black tracking-tight text-[#3B1E8F]">
            Mohalla<span className="text-[#C8951A]">Rider</span>
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B5AA6]">
            Partner ID: MHL-RDR-{String(rider.id).padStart(4, "0")}
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md mx-auto px-4 py-8 space-y-4">
        <div className="bg-white border border-[#EAD9C0] rounded-3xl p-6 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-[#FDF3E0] text-[#C8951A] mx-auto flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="mt-4 text-xl font-black text-[#2A1B5E]">Account Paused</h1>
          <p className="mt-1 text-xs text-[#5B5486] leading-relaxed">
            Your delivery partner account is currently <strong className="uppercase">{rider.status}</strong>.
            You cannot receive or accept delivery orders until the MohallaShop fleet team reactivates it.
          </p>
          <div className="mt-4 p-3 rounded-2xl bg-[#F6F4FF] border border-[#E7E2FA] text-left text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[#6B5AA6]">Registered mobile</span>
              <span className="font-mono font-bold">+91 {rider.phone.replace(/[^0-9]/g, "").slice(-10)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B5AA6]">City</span>
              <span className="font-semibold">{rider.city}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B5AA6]">KYC status</span>
              <span className="font-semibold uppercase">{rider.kyc_status}</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E7E2FA] rounded-3xl p-5 shadow-sm space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-[#3B1E8F] flex items-center gap-1.5">
            <LifeBuoy className="w-4 h-4" /> Need help?
          </h2>
          <p className="text-xs text-[#5B5486]">
            Contact the fleet support team with your Partner ID and we will review your account.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <a
              href="tel:+919826012345"
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#3B1E8F] text-white text-xs font-bold"
            >
              <Phone className="w-3.5 h-3.5" /> Call support
            </a>
            <a
              href="mailto:support@mohallashop.in"
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#FDF3E0] text-[#8A6410] border border-[#EAD9C0] text-xs font-bold"
            >
              <Mail className="w-3.5 h-3.5" /> Email
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-white border border-[#E7E2FA] text-[#3B1E8F] text-xs font-bold disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} /> Refresh status
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-[#F6F4FF] border border-[#E7E2FA] text-[#5B5486] text-xs font-bold"
          >
            <LogOut className="w-3.5 h-3.5" /> Log out
          </button>
        </div>
      </main>
    </div>
  );
};

export default RiderSuspended;
