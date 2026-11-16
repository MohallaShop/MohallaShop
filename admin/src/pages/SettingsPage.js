import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { useToast } from "../context/ToastContext";
export const SettingsPage = ({ initialTab, initialSection }) => {
    const { toast } = useToast();
    const [settings, setSettings] = useState([]);
    const [loading, setLoading] = useState(true);
    // Tab mapping
    const targetInitial = initialTab || initialSection || "general";
    const [activeTab, setActiveTab] = useState(targetInitial);
    const [savingKey, setSavingKey] = useState(null);
    // Form local state
    const [formValues, setFormValues] = useState({});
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
                const map = {};
                res.settings.forEach((s) => {
                    map[s.key] = s.value;
                });
                setFormValues(map);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load platform settings");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchSettings();
    }, []);
    const handleSaveSetting = async (key) => {
        setSavingKey(key);
        try {
            await adminApi.saveSetting(key, formValues[key] || "");
            toast.success(`Setting '${key}' saved successfully`);
        }
        catch (err) {
            toast.error(err.message || `Failed to save setting ${key}`);
        }
        finally {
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
    return (_jsxs("div", { className: "admin-settings-page__section-f4ad351", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Platform Configuration" }), _jsx("p", { className: "admin-settings-page__body-text-7427f32 admin-desc", children: "Central operational policies, commission rates, and security enforcement parameters." })] }), _jsx("div", { className: "admin-settings-page__layout-221db10", children: tabs.map((t) => (_jsx("button", { onClick: () => setActiveTab(t.id), className: `admin-settings-page__action-66b166d ${activeTab === t.id
                        ? "admin-settings-page__action-2232776"
                        : "admin-settings-page__action-8349da9"}`, children: t.label }, t.id))) }), _jsx("div", { className: "admin-settings-page__section-5146121 admin-card", children: loading ? (_jsx("div", { className: "admin-settings-page__section-5e97445", children: "Loading settings..." })) : (_jsx("div", { className: "admin-settings-page__layout-21f06d8", children: currentSettings.map((s) => (_jsxs("div", { className: "admin-settings-page__panel-6849eb7", children: [_jsxs("div", { className: "admin-settings-page__layout-4692d29", children: [_jsx("label", { className: "admin-settings-page__field-label-15caed0", children: s.key.replace(/_/g, " ") }), _jsx("span", { className: "admin-settings-page__text-9a74303", children: s.key })] }), _jsxs("div", { className: "admin-settings-page__layout-e7999ca", children: [_jsx("input", { type: "text", value: formValues[s.key] !== undefined ? formValues[s.key] : s.value, onChange: (e) => setFormValues((prev) => ({ ...prev, [s.key]: e.target.value })), className: "admin-settings-page__field-7a62c3c" }), _jsx("button", { onClick: () => handleSaveSetting(s.key), disabled: savingKey === s.key, className: "admin-settings-page__action-070776d", children: savingKey === s.key ? "Saving..." : "Save" })] }), s.updated_by && (_jsxs("div", { className: "admin-settings-page__section-638f4c8", children: ["Updated by ", s.updated_by, " at ", new Date(s.updated_at).toLocaleString()] }))] }, s.key))) })) })] }));
};
