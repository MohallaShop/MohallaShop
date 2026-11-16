import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, useEffect } from "react";
import { adminApi, getAdminToken, setAdminToken, clearAdminToken } from "../lib/adminApi";
import { hasPermission } from "../lib/permissions";
const AdminAuthContext = createContext(undefined);
export const AdminAuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const refreshUser = async () => {
        const token = getAdminToken();
        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }
        try {
            const res = await adminApi.getMe();
            if (res.success && res.user) {
                setUser(res.user);
            }
            else {
                clearAdminToken();
                setUser(null);
            }
        }
        catch {
            clearAdminToken();
            setUser(null);
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        refreshUser();
    }, []);
    const login = async (identifier, pass) => {
        const res = await adminApi.login(identifier, pass);
        if (res.success && res.token) {
            setAdminToken(res.token);
            setUser(res.user);
        }
        else {
            throw new Error("Login failed");
        }
    };
    const logout = () => {
        adminApi.logout().catch(() => { });
        clearAdminToken();
        setUser(null);
    };
    const can = (permissionKey) => hasPermission(user, permissionKey);
    return (_jsx(AdminAuthContext.Provider, { value: { user, loading, login, logout, can, refreshUser }, children: children }));
};
export function useAdminAuth() {
    const context = useContext(AdminAuthContext);
    if (!context)
        throw new Error("useAdminAuth must be used within an AdminAuthProvider");
    return context;
}
