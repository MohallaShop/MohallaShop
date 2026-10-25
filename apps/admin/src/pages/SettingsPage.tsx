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
    <div className="space-y-4 w-full min-w-0">
      <div>
        <h2 className="admin-heading">Platform Configuration</h2>
        <p className="admin-desc mt-0.5">
          Central operational policies, commission rates, and security enforcement parameters.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === t.id
                ? "border-[#6C2BD9] text-[#6C2BD9] dark:text-purple-400 font-bold"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Full-width Settings Cards Container */}
      <div className="admin-card p-4 sm:p-6 w-full">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400 animate-pulse">Loading settings...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {currentSettings.map((s) => (
              <div key={s.key} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200 capitalize">
                    {s.key.replace(/_/g, " ")}
                  </label>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                    {s.key}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={formValues[s.key] !== undefined ? formValues[s.key] : s.value}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, [s.key]: e.target.value }))
                    }
                    className="flex-1 h-9 px-3 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-1 focus:ring-purple-600"
                  />
                  <button
                    onClick={() => handleSaveSetting(s.key)}
                    disabled={savingKey === s.key}
                    className="h-9 px-3.5 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50 shrink-0"
                  >
                    {savingKey === s.key ? "Saving..." : "Save"}
                  </button>
                </div>
                {s.updated_by && (
                  <div className="text-[10px] text-slate-400 dark:text-slate-500">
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
