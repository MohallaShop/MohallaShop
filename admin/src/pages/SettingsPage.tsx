import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { useToast } from "../context/ToastContext";
import { PlatformSetting } from "../types/admin";

export const SettingsPage: React.FC = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState<PlatformSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("general");
  const [savingKey, setSavingKey] = useState<string | null>(null);

  // Form local state
  const [formValues, setFormValues] = useState<Record<string, string>>({});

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
  ];

  const currentSettings = settings.filter((s) => s.group_name === activeTab);

  return (
    <div className="space-y-3 sm:space-y-4">
      <div>
        <h2 className="admin-heading">Platform Configuration</h2>
        <p className="admin-desc mt-0.5">
          Central operational policies, commission rates, and security enforcement parameters.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`pb-2 px-2.5 text-[11.5px] font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === t.id
                ? "border-emerald-600 text-emerald-700 dark:text-emerald-400 font-bold"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="admin-card p-3 sm:p-4 max-w-3xl">
        {loading ? (
          <div className="py-10 text-center text-xs text-slate-400">Loading settings...</div>
        ) : (
          <div className="space-y-3.5">
            {currentSettings.map((s) => (
              <div key={s.key} className="pb-3 border-b border-slate-100 dark:border-slate-800/80 last:border-b-0 space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11.5px] font-bold text-slate-800 dark:text-slate-200 capitalize">
                    {s.key.replace(/_/g, " ")}
                  </label>
                  <span className="text-[9.5px] text-slate-400 dark:text-slate-500 font-mono">{s.key}</span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={formValues[s.key] !== undefined ? formValues[s.key] : s.value}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, [s.key]: e.target.value }))
                    }
                    className="flex-1 h-9 px-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-medium focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    onClick={() => handleSaveSetting(s.key)}
                    disabled={savingKey === s.key}
                    className="h-9 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50 shrink-0"
                  >
                    {savingKey === s.key ? "Saving..." : "Save"}
                  </button>
                </div>
                {s.updated_by && (
                  <div className="text-[9.5px] text-slate-400 dark:text-slate-500">
                    Last updated by {s.updated_by} at {new Date(s.updated_at).toLocaleString()}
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
