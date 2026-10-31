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
    <div className="admin-settings-page__section-f4ad351">
      <div>
        <h2 className="admin-heading">Platform Configuration</h2>
        <p className="admin-settings-page__body-text-7427f32 admin-desc">
          Central operational policies, commission rates, and security enforcement parameters.
        </p>
      </div>

      {/* Tabs */}
      <div className="admin-settings-page__layout-221db10">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`admin-settings-page__action-66b166d ${
              activeTab === t.id
                ? "admin-settings-page__action-2232776"
                : "admin-settings-page__action-8349da9"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Full-width Settings Cards Container */}
      <div className="admin-settings-page__section-5146121 admin-card">
        {loading ? (
          <div className="admin-settings-page__section-5e97445">Loading settings...</div>
        ) : (
          <div className="admin-settings-page__layout-21f06d8">
            {currentSettings.map((s) => (
              <div key={s.key} className="admin-settings-page__panel-6849eb7">
                <div className="admin-settings-page__layout-4692d29">
                  <label className="admin-settings-page__field-label-15caed0">
                    {s.key.replace(/_/g, " ")}
                  </label>
                  <span className="admin-settings-page__text-9a74303">
                    {s.key}
                  </span>
                </div>

                <div className="admin-settings-page__layout-e7999ca">
                  <input
                    type="text"
                    value={formValues[s.key] !== undefined ? formValues[s.key] : s.value}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, [s.key]: e.target.value }))
                    }
                    className="admin-settings-page__field-7a62c3c"
                  />
                  <button
                    onClick={() => handleSaveSetting(s.key)}
                    disabled={savingKey === s.key}
                    className="admin-settings-page__action-070776d"
                  >
                    {savingKey === s.key ? "Saving..." : "Save"}
                  </button>
                </div>
                {s.updated_by && (
                  <div className="admin-settings-page__section-638f4c8">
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
