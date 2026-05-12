// src/context/AuthContext.jsx - FIXED VERSION
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import API from "@/services/api";
import { toast } from "sonner";

// Create context
const AuthContext = createContext(null);

// Helper functions outside component for better stability
const getUserFromStorage = () => {
  // Try multiple possible key names for compatibility
  const storedUser = localStorage.getItem("user");
  const token = localStorage.getItem("accessToken") || 
                localStorage.getItem("access_token") || 
                localStorage.getItem("token");
  
  if (storedUser && token) {
    try {
      const parsedUser = JSON.parse(storedUser);
      // Normalize role
      let normalizedRole = parsedUser.role || "";
      
      if (normalizedRole === "entreprise" || normalizedRole === "company") {
        normalizedRole = "company";
      } else if (normalizedRole === "candidat" || normalizedRole === "candidate") {
        normalizedRole = "candidate";
      } else if (normalizedRole === "administrateur" || normalizedRole === "admin") {
        normalizedRole = "admin";
      }
      
      parsedUser.role = normalizedRole;
      return { user: parsedUser, token };
    } catch (e) {
      console.error("Failed to parse user data", e);
      clearAuthStorage();
      return null;
    }
  }
  return null;
};

const clearAuthStorage = () => {
  localStorage.removeItem("user");
  localStorage.removeItem("accessToken");
  localStorage.removeItem("access_token");
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("userRole");
};

// Export the hook as a named export
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingApplication, setPendingApplication] = useState(null);

  // Load user on mount
  useEffect(() => {
    const authData = getUserFromStorage();
    if (authData) {
      setUser(authData.user);
      console.log("✅ Auth loaded from localStorage:", authData.user.email, "Role:", authData.user.role);
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      console.log("🔐 Attempting login for:", email);
      
      const response = await API.Login({ email, password });
      
      console.log("📥 Full response:", response);
      console.log("📥 Response data:", response.data);
      
      if (!response.data) {
        console.error("No response data");
        throw new Error("No response from server");
      }
      
      const responseData = response.data;
      
      // Handle different response structures
      let userData, tokens;
      
      if (responseData.data && responseData.data.user && responseData.data.tokens) {
        userData = responseData.data.user;
        tokens = responseData.data.tokens;
      } else if (responseData.user && responseData.tokens) {
        userData = responseData.user;
        tokens = responseData.tokens;
      } else if (responseData.data && responseData.data.user && responseData.data.accessToken) {
        userData = responseData.data.user;
        tokens = {
          accessToken: responseData.data.accessToken,
          refreshToken: responseData.data.refreshToken
        };
      } else {
        console.error("Unknown response structure:", responseData);
        throw new Error("Invalid response structure from server");
      }
      
      if (!userData || !tokens) {
        console.error("Missing user or tokens:", { userData, tokens });
        throw new Error("Missing user or token data");
      }
      
      console.log("✅ User data:", userData);
      console.log("✅ Role from backend:", userData.role);
      
      // Normalize role
      let normalizedRole = (userData.role || "").toLowerCase();
      
      const roleMap = {
        "entreprise": "company",
        "candidat": "candidate",
        "administrateur": "admin"
      };
      
      normalizedRole = roleMap[normalizedRole] || normalizedRole;
      userData.role = normalizedRole;
      
      console.log("✅ Normalized role:", normalizedRole);
      
      const accessToken = tokens.accessToken || tokens.access_token;
      const refreshToken = tokens.refreshToken || tokens.refresh_token;
      
      // Store with consistent keys
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("token", accessToken);
      localStorage.setItem("userRole", normalizedRole);
      
      if (refreshToken) {
        localStorage.setItem("refreshToken", refreshToken);
      }
      
      setUser(userData);
      console.log("✅ Login successful, user:", userData.email, "Role:", normalizedRole);
      
      toast.success(`Welcome back, ${userData.prenom || userData.nom || userData.email || userData.nomEntreprise || 'User'}!`);
      
      return { success: true, user: userData, role: normalizedRole };
    } catch (error) {
      console.error("❌ Login error:", error);
      console.error("Error details:", error.response?.data);
      
      const errorMessage = error.response?.data?.message || error.message || "Login failed";
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, []);

  const signup = useCallback(async (userData, role) => {
    try {
      const response = await API.Register(userData, role);
      const responseData = response.data || response;
      const newUser = responseData.user || responseData.candidat || responseData.entreprise;
      
      if (newUser) {
        toast.success(`Welcome to TalentMatch AI, ${newUser.email || newUser.nom}!`);
        return { success: true, user: newUser };
      }
      return { success: false, error: "Signup failed" };
    } catch (error) {
      console.error("Signup error:", error);
      toast.error(error.response?.data?.message || "Signup failed");
      return { success: false, error: error.message };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    clearAuthStorage();
    toast.success("Logged out successfully");
    console.log("👋 User logged out");
  }, []);

  const setPendingJobApplication = useCallback((jobData) => {
    setPendingApplication(jobData);
  }, []);

  const clearPendingApplication = useCallback(() => {
    setPendingApplication(null);
  }, []);

  // Memoized values to prevent unnecessary re-renders
  const value = useMemo(() => ({
    user,
    loading,
    login,
    signup,
    logout,
    pendingApplication,
    setPendingJobApplication,
    clearPendingApplication,
    isAuthenticated: !!user,
    isCandidate: user?.role === "candidate",
    isCompany: user?.role === "company",
    isAdmin: user?.role === "admin",
  }), [user, loading, login, signup, logout, pendingApplication, setPendingJobApplication, clearPendingApplication]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}