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
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Platform Configuration</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Central operational policies, commission rates, and security enforcement parameters.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === t.id
                ? "border-emerald-600 text-emerald-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="admin-card p-5 max-w-3xl">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading settings...</div>
        ) : (
          <div className="space-y-5">
            {currentSettings.map((s) => (
              <div key={s.key} className="pb-4 border-b border-slate-100 last:border-b-0 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 capitalize">
                    {s.key.replace(/_/g, " ")}
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono">{s.key}</span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={formValues[s.key] !== undefined ? formValues[s.key] : s.value}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, [s.key]: e.target.value }))
                    }
                    className="flex-1 p-2 text-xs bg-slate-50 border border-slate-200 rounded text-slate-900 font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    onClick={() => handleSaveSetting(s.key)}
                    disabled={savingKey === s.key}
                    className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {savingKey === s.key ? "Saving..." : "Save"}
                  </button>
                </div>
                {s.updated_by && (
                  <div className="text-[10px] text-slate-400">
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
