import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { useToast } from "../context/ToastContext";

interface PlatformSettingsForm {
  support_phone: string;
  support_email: string;
  support_whatsapp: string;
  support_hours: string;
  support_address: string;
  platform_name: string;
  platform_tagline: string;
  platform_fee_inr: string;
  seller_commission_pct: string;
  min_order_amount_default: string;
  default_city: string;
  default_pincode: string;
}

const DEFAULT_SETTINGS: PlatformSettingsForm = {
  support_phone: "+91 6263266817",
  support_email: "MohallaShop2026@gmail.com",
  support_whatsapp: "+91 6263266817",
  support_hours: "9:00 AM – 9:00 PM (Daily)",
  support_address: "Jiwaji Ganj / Station Road, Morena, MP - 476001",
  platform_name: "MohallaShop",
  platform_tagline: "Aapki Apni Dukaan, Instant Delivery",
  platform_fee_inr: "5",
  seller_commission_pct: "5.0",
  min_order_amount_default: "99",
  default_city: "Morena",
  default_pincode: "476001",
};

export const SettingsPage: React.FC = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<PlatformSettingsForm>(DEFAULT_SETTINGS);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSettings();
      if (res && res.settings && Array.isArray(res.settings)) {
        const map: Record<string, string> = {};
        res.settings.forEach((s: any) => {
          map[s.key] = s.value;
        });
        setForm((prev) => ({
          ...prev,
          support_phone: map.support_phone || prev.support_phone,
          support_email: map.support_email || prev.support_email,
          support_whatsapp: map.support_whatsapp || prev.support_whatsapp,
          support_hours: map.support_hours || prev.support_hours,
          support_address: map.support_address || prev.support_address,
          platform_name: map.platform_name || prev.platform_name,
          platform_tagline: map.platform_tagline || prev.platform_tagline,
          platform_fee_inr: map.platform_fee_inr || prev.platform_fee_inr,
          seller_commission_pct: map.seller_commission_pct || prev.seller_commission_pct,
          min_order_amount_default: map.min_order_amount_default || prev.min_order_amount_default,
          default_city: map.default_city || prev.default_city,
          default_pincode: map.default_pincode || prev.default_pincode,
        }));
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load platform settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (field: keyof PlatformSettingsForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.saveSettingsBatch(form as any);
      toast.success("All platform settings synced across Customer, Seller & Rider portals!");
    } catch (err: any) {
      toast.error(err.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-vertical-space-4-3e7ce admin-width-full-6da6a admin-min-width-0-7e0b7">
      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-gap-4-0c3bc admin-flex-wrap-c1f96">
        <div>
          <h2 className="admin-heading">Platform Settings & Contact Sync</h2>
          <p className="admin-desc admin-margin-top-0-5-15e1b">
            Manage live platform contact details, fees, and operational policies. Any changes saved here dynamically reflect across customer help, seller onboarding, and rider fleet.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSaveAll}
          disabled={saving || loading}
          className="admin-height-10-b989c admin-padding-inline-5-5386f admin-background-6c2bd9-ccb16 admin-hover-bg-5b21b6-2e747 admin-text-color-white-72a4c admin-border-radius-xl-a217b admin-font-size-xs-35909 admin-font-bold-69450 admin-box-shadow-md-febc3 admin-box-shadow-purple-950-30-a6445 admin-transition-all admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8"
        >
          {saving ? "Syncing..." : "💾 Save & Sync All Settings"}
        </button>
      </div>

      <form onSubmit={handleSaveAll} className="admin-vertical-space-5-bfef8 admin-margin-top-2-21151">
        {/* SECTION 1: LIVE SUPPORT & CUSTOMER CARE CHANNELS */}
        <div className="admin-card admin-padding-5-cf271 admin-vertical-space-4-3e7ce">
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-padding-bottom-3-1b2d5">
            <span className="admin-font-size-lg-2a0e4">🎧</span>
            <div>
              <h3 className="admin-font-size-sm-fc747 admin-font-extrabold-0ce2a admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                Support & Contact Channels (Live Sync)
              </h3>
              <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
                These contact numbers and emails automatically show in Customer Footer, Seller Help Desk, and Rider Dispatch.
              </p>
            </div>
          </div>

          <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-md-grid-cols-2-a16f6 admin-gap-4-0c3bc">
            <div>
              <label className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-display-block-66c3a admin-margin-bottom-1-98782">
                Official Support Phone
              </label>
              <input
                type="text"
                value={form.support_phone}
                onChange={(e) => handleChange("support_phone", e.target.value)}
                placeholder="+91 6263266817"
                className="admin-width-full-6da6a admin-height-10-b989c admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-medium-2689f"
              />
            </div>

            <div>
              <label className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-display-block-66c3a admin-margin-bottom-1-98782">
                Official Support Email
              </label>
              <input
                type="email"
                value={form.support_email}
                onChange={(e) => handleChange("support_email", e.target.value)}
                placeholder="MohallaShop2026@gmail.com"
                className="admin-width-full-6da6a admin-height-10-b989c admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-medium-2689f"
              />
            </div>

            <div>
              <label className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-display-block-66c3a admin-margin-bottom-1-98782">
                WhatsApp Helpline Number
              </label>
              <input
                type="text"
                value={form.support_whatsapp}
                onChange={(e) => handleChange("support_whatsapp", e.target.value)}
                placeholder="+91 6263266817"
                className="admin-width-full-6da6a admin-height-10-b989c admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-medium-2689f"
              />
            </div>

            <div>
              <label className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-display-block-66c3a admin-margin-bottom-1-98782">
                Operational Support Hours
              </label>
              <input
                type="text"
                value={form.support_hours}
                onChange={(e) => handleChange("support_hours", e.target.value)}
                placeholder="9:00 AM – 9:00 PM (Daily)"
                className="admin-width-full-6da6a admin-height-10-b989c admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-medium-2689f"
              />
            </div>

            <div className="admin-md-col-span-2-58e17">
              <label className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-display-block-66c3a admin-margin-bottom-1-98782">
                Local Office / Grievance Address
              </label>
              <input
                type="text"
                value={form.support_address}
                onChange={(e) => handleChange("support_address", e.target.value)}
                placeholder="Jiwaji Ganj / Station Road, Morena, MP - 476001"
                className="admin-width-full-6da6a admin-height-10-b989c admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-medium-2689f"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: COMMERCE & MONETIZATION SETTINGS */}
        <div className="admin-card admin-padding-5-cf271 admin-vertical-space-4-3e7ce">
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-padding-bottom-3-1b2d5">
            <span className="admin-font-size-lg-2a0e4">💰</span>
            <div>
              <h3 className="admin-font-size-sm-fc747 admin-font-extrabold-0ce2a admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                Monetization & Delivery Economics
              </h3>
              <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
                Applied during customer checkout and merchant settlement calculations.
              </p>
            </div>
          </div>

          <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-md-grid-cols-3-3286b admin-gap-4-0c3bc">
            <div>
              <label className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-display-block-66c3a admin-margin-bottom-1-98782">
                Platform Convenience Fee (₹)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.platform_fee_inr}
                onChange={(e) => handleChange("platform_fee_inr", e.target.value)}
                className="admin-width-full-6da6a admin-height-10-b989c admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-medium-2689f"
              />
              <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-margin-top-1-98782 admin-display-block-66c3a">
                Charged to customer per cart checkout
              </span>
            </div>

            <div>
              <label className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-display-block-66c3a admin-margin-bottom-1-98782">
                Default Seller Commission (%)
              </label>
              <input
                type="number"
                min="0"
                max="50"
                step="0.5"
                value={form.seller_commission_pct}
                onChange={(e) => handleChange("seller_commission_pct", e.target.value)}
                className="admin-width-full-6da6a admin-height-10-b989c admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-medium-2689f"
              />
              <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-margin-top-1-98782 admin-display-block-66c3a">
                Deducted on successful deliveries
              </span>
            </div>

            <div>
              <label className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-display-block-66c3a admin-margin-bottom-1-98782">
                Min Order Amount for Delivery (₹)
              </label>
              <input
                type="number"
                min="0"
                step="10"
                value={form.min_order_amount_default}
                onChange={(e) => handleChange("min_order_amount_default", e.target.value)}
                className="admin-width-full-6da6a admin-height-10-b989c admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-medium-2689f"
              />
              <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-margin-top-1-98782 admin-display-block-66c3a">
                Cart threshold before checkout is enabled
              </span>
            </div>
          </div>
        </div>

        {/* SECTION 3: PLATFORM BRANDING & PRIMARY ZONE */}
        <div className="admin-card admin-padding-5-cf271 admin-vertical-space-4-3e7ce">
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-padding-bottom-3-1b2d5">
            <span className="admin-font-size-lg-2a0e4">📍</span>
            <div>
              <h3 className="admin-font-size-sm-fc747 admin-font-extrabold-0ce2a admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                Branding & Primary Service Zone
              </h3>
              <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
                Identity and geographical default operational region.
              </p>
            </div>
          </div>

          <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-md-grid-cols-2-a16f6 admin-gap-4-0c3bc">
            <div>
              <label className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-display-block-66c3a admin-margin-bottom-1-98782">
                Platform Name
              </label>
              <input
                type="text"
                value={form.platform_name}
                onChange={(e) => handleChange("platform_name", e.target.value)}
                className="admin-width-full-6da6a admin-height-10-b989c admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-medium-2689f"
              />
            </div>

            <div>
              <label className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-display-block-66c3a admin-margin-bottom-1-98782">
                Platform Tagline
              </label>
              <input
                type="text"
                value={form.platform_tagline}
                onChange={(e) => handleChange("platform_tagline", e.target.value)}
                className="admin-width-full-6da6a admin-height-10-b989c admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-medium-2689f"
              />
            </div>

            <div>
              <label className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-display-block-66c3a admin-margin-bottom-1-98782">
                Default City
              </label>
              <input
                type="text"
                value={form.default_city}
                onChange={(e) => handleChange("default_city", e.target.value)}
                className="admin-width-full-6da6a admin-height-10-b989c admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-medium-2689f"
              />
            </div>

            <div>
              <label className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-6cb40 admin-dark-text-slate-200-7b1a9 admin-display-block-66c3a admin-margin-bottom-1-98782">
                Primary PIN Code
              </label>
              <input
                type="text"
                value={form.default_pincode}
                onChange={(e) => handleChange("default_pincode", e.target.value)}
                className="admin-width-full-6da6a admin-height-10-b989c admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-medium-2689f"
              />
            </div>
          </div>
        </div>

        {/* BOTTOM ACTION */}
        <div className="admin-display-flex-60fbb admin-justify-content-end-76ddb admin-padding-top-2-21151">
          <button
            type="submit"
            disabled={saving || loading}
            className="admin-height-11-c9676 admin-padding-inline-6-b2fc4 admin-background-6c2bd9-ccb16 admin-hover-bg-5b21b6-2e747 admin-text-color-white-72a4c admin-border-radius-xl-a217b admin-font-size-xs-35909 admin-font-extrabold-0ce2a admin-box-shadow-md-febc3 admin-transition-all admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8"
          >
            {saving ? "Saving All Settings..." : "Save All Platform Settings"}
          </button>
        </div>
      </form>
    </div>
  );
};
