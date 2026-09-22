import React, { createContext, useContext, useState, useEffect } from "react";
import { AdminUser } from "../types/admin";
import { adminApi, getAdminToken, setAdminToken, clearAdminToken } from "../lib/adminApi";
import { hasPermission } from "../lib/permissions";

interface AdminAuthContextType {
  user: AdminUser | null;
  loading: boolean;
  login: (identifier: string, pass: string) => Promise<void>;
  logout: () => void;
  can: (permissionKey: string) => boolean;
  refreshUser: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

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
      } else {
        clearAdminToken();
        setUser(null);
      }
    } catch {
      clearAdminToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (identifier: string, pass: string) => {
    const res = await adminApi.login(identifier, pass);
    if (res.success && res.token) {
      setAdminToken(res.token);
      setUser(res.user);
    } else {
      throw new Error("Login failed");
    }
  };

  const logout = () => {
    adminApi.logout().catch(() => {});
    clearAdminToken();
    setUser(null);
  };

  const can = (permissionKey: string) => hasPermission(user, permissionKey);

  return (
    <AdminAuthContext.Provider value={{ user, loading, login, logout, can, refreshUser }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  return context;
}
