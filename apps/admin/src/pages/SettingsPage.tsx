import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { useToast } from "../context/ToastContext";
import { PlatformSetting } from "../types/admin";

export interface SettingsPageProps {
  initialTab?: string;
  initialSection?: string;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ initialTab, initialSection }) => {
  const { toast } = useToast();
  const [settings, setSettings] = useState<PlatformSetting[]>([]);
  const [loading, setLoading] = useState(true);

  // Tab mapping
  const targetInitial = initialTab || initialSection || "general";
  const [activeTab, setActiveTab] = useState(targetInitial);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  // Form local state
  const [formValues, setFormValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialTab || initialSection) {
      setActiveTab(initialTab || initialSection || "general");
    }
  }, [initialTab, initialSection]);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSettings();
      if (res && res.settings) {
        setSettings(res.settings);
        const map: Record<string, string> = {};
        res.settings.forEach((s: PlatformSetting) => {
          map[s.key] = s.value;
        });
        setFormValues(map);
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

  const handleSaveSetting = async (key: string) => {
    setSavingKey(key);
    try {
      await adminApi.saveSetting(key, formValues[key] || "");
      toast.success(`Setting '${key}' saved successfully`);
    } catch (err: any) {
      toast.error(err.message || `Failed to save setting ${key}`);
    } finally {
      setSavingKey(null);
    }
  };

  const tabs = [
    { id: "general", label: "General & Branding" },
    { id: "marketplace", label: "Marketplace Rules" },
    { id: "security", label: "Security & Sessions" },
    { id: "feature-flags", label: "Feature Flags" },
    { id: "notifications", label: "Notifications" },
    { id: "payments-delivery", label: "Payments & Delivery" },
    { id: "integrations", label: "Integrations & APIs" },
  ];

  // If a tab has settings mapped to it, display them; otherwise display general/all
  let currentSettings = settings.filter((s) => s.group_name === activeTab);
  if (currentSettings.length === 0 && settings.length > 0) {
    currentSettings = settings;
  }

  return (
    <div className="admin-vertical-space-4-3e7ce admin-width-full-6da6a admin-min-width-0-7e0b7">
      <div>
        <h2 className="admin-heading">Platform Configuration</h2>
        <p className="admin-desc admin-margin-top-0-5-15e1b">
          Central operational policies, commission rates, and security enforcement parameters.
        </p>
      </div>

      {/* Tabs */}
      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-overflow-x-auto-1384f admin-padding-bottom-1-569eb">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`admin-padding-bottom-2-5-c1e24 admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-border-b-2-65ac0 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-whitespace-nowrap-e82ae ${
              activeTab === t.id
                ? "admin-border-6c2bd9-97982 admin-font-size-6c2bd9-4f037 admin-dark-text-purple-400-a7f27 admin-font-bold-69450"
                : "admin-border-transparent-521fa admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-hover-text-slate-800-eeb53 admin-dark-hover-text-slate-200-7f6c8"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Full-width Settings Cards Container */}
      <div className="admin-card admin-padding-4-8e634 admin-sm-p-6-59c79 admin-width-full-6da6a">
        {loading ? (
          <div className="admin-padding-block-12-61357 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c admin-animate-pulse-d59b9">Loading settings...</div>
        ) : (
          <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-lg-grid-cols-2-2f27a admin-gap-4-0c3bc admin-sm-gap-6-022e8">
            {currentSettings.map((s) => (
              <div key={s.key} className="admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-100-e4888 admin-dark-border-slate-800-80-5f0ea admin-background-slate-50-50-dc229 admin-dark-bg-slate-900-40-c50b8 admin-vertical-space-2-6f7e0">
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                  <label className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-capitalize-d01a3">
                    {s.key.replace(/_/g, " ")}
                  </label>
                  <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-font-mono-0e657 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-07389 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7">
                    {s.key}
                  </span>
                </div>

                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                  <input
                    type="text"
                    value={formValues[s.key] !== undefined ? formValues[s.key] : s.value}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, [s.key]: e.target.value }))
                    }
                    className="admin-flex-1-36e57 admin-height-9-e7a76 admin-padding-inline-3-0e17f admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-medium-2689f admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a"
                  />
                  <button
                    onClick={() => handleSaveSetting(s.key)}
                    disabled={savingKey === s.key}
                    className="admin-height-9-e7a76 admin-padding-inline-3-5-e0d9c admin-background-6c2bd9-ccb16 admin-hover-bg-5b21b6-2e747 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-box-shadow-xs-cef5b admin-disabled-opacity-50-b29d8 admin-shrink-0-012fb"
                  >
                    {savingKey === s.key ? "Saving..." : "Save"}
                  </button>
                </div>
                {s.updated_by && (
                  <div className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16">
                    Updated by {s.updated_by} at {new Date(s.updated_at).toLocaleString()}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
