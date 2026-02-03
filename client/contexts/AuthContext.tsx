import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api, APIError } from "@/lib/api";
import { setCurrentClinicId, storage } from "@/lib/storage";
import sync from "@/lib/sync";

interface Doctor {
  id: string;
  username: string;
  name: string;
  email?: string;
  phone?: string;
  specialization?: string;
  avatarUrl?: string;
  clinicId?: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  isBackendAvailable: boolean;
  backendError: string | null;
  doctor: Doctor | null;
  token: string | null;
  authToken: string | null;
  login: (doctor: Doctor, token: string) => Promise<void>;
  logout: () => Promise<void>;
  updateDoctor: (updates: Partial<Doctor>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isBackendAvailable, setIsBackendAvailable] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);
  const healthCheckIntervalRef = React.useRef<NodeJS.Timeout | null>(null);
  const dataSyncIntervalRef = React.useRef<NodeJS.Timeout | null>(null);

  // Health check - verify backend is available
  const checkBackendHealth = async () => {
    try {
      await api.healthCheck();
      setIsBackendAvailable(true);
      setBackendError(null);
    } catch (error) {
      console.error("🔴 Backend health check failed:", error);
      setIsBackendAvailable(false);
      setBackendError(error instanceof Error ? error.message : "Backend unavailable");
      
      // Force logout if backend becomes unavailable
      if (token && doctor) {
        await forceLogout();
      }
    }
  };

  // Start periodic health checks
  const startHealthCheckInterval = () => {
    // Check immediately
    checkBackendHealth();
    
    // Then check every 30 seconds
    healthCheckIntervalRef.current = setInterval(() => {
      checkBackendHealth();
    }, 30000);
  };

  // Stop health checks
  const stopHealthCheckInterval = () => {
    if (healthCheckIntervalRef.current) {
      clearInterval(healthCheckIntervalRef.current);
      healthCheckIntervalRef.current = null;
    }
  };

  // Sync clinic data from API every 30 minutes
  const startDataSyncInterval = () => {
    if (dataSyncIntervalRef.current) return; // Already running
    
    dataSyncIntervalRef.current = setInterval(async () => {
      if (token && isBackendAvailable) {
        try {
          console.log('🔄 Auto-syncing clinic data (30-minute interval)...');
          await api.syncClinicDataAfterLogin(token);
        } catch (error) {
          console.error('Error auto-syncing clinic data:', error);
        }
      }
    }, 30 * 60 * 1000); // 30 minutes
  };

  // Stop data sync interval
  const stopDataSyncInterval = () => {
    if (dataSyncIntervalRef.current) {
      clearInterval(dataSyncIntervalRef.current);
      dataSyncIntervalRef.current = null;
    }
  };

  // Force logout when backend is unavailable
  const forceLogout = async () => {
    console.log("🔴 Forcing logout due to backend unavailability");
    setToken(null);
    setDoctor(null);
    setIsBackendAvailable(false);
    
    try {
      await Promise.all([
        AsyncStorage.removeItem("authToken"),
        AsyncStorage.removeItem("doctor"),
      ]);
    } catch (error) {
      console.error("Error clearing storage:", error);
    }
  };

  useEffect(() => {
    checkAuth();
    return () => {
      stopHealthCheckInterval();
      stopDataSyncInterval();
    };
  }, []);

  const checkAuth = async () => {
    try {
      // Check backend first
      await api.healthCheck();
      setIsBackendAvailable(true);
      setBackendError(null);

      // Then check local auth
      const storedToken = await AsyncStorage.getItem("authToken");
      const storedDoctor = await AsyncStorage.getItem("doctor");
      
      if (storedToken && storedDoctor) {
        setToken(storedToken);
        setDoctor(JSON.parse(storedDoctor));
        startHealthCheckInterval();
      }
    } catch (error) {
      console.error("❌ Backend unavailable or auth check failed:", error);
      setIsBackendAvailable(false);
      setBackendError(error instanceof Error ? error.message : "Backend unavailable");
      setToken(null);
      setDoctor(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (doctorData: Doctor, authToken: string) => {
    try {
      // Verify backend is available before allowing login
      await api.healthCheck();
      setIsBackendAvailable(true);
      setBackendError(null);

      // Set clinic context for storage isolation
      // Clinic ID can be provided as doctor.clinicId or doctor.id (backend uses `id`)
      const resolvedClinicId = doctorData.clinicId || doctorData.id;
      if (resolvedClinicId) {
        setCurrentClinicId(resolvedClinicId);
        console.log(`🏥 Switched to clinic: ${resolvedClinicId}`);
      } else {
        console.warn('⚠️  Doctor object missing clinicId/id');
      }

      setDoctor(doctorData);
      setToken(authToken);
      await AsyncStorage.setItem("authToken", authToken);
      await AsyncStorage.setItem("doctor", JSON.stringify(doctorData));

      // Start background sync processor (queue + retries)
      try {
        sync.startSyncProcessor(authToken);
      } catch (e) {
        console.warn('Could not start sync processor:', e);
      }

      // 🔄 IMPORTANT: Fetch clinic data from API and cache it locally
      // This ensures consistent data across all devices
      await api.syncClinicDataAfterLogin(authToken);

      // Start health checks and periodic data sync after successful login
      startHealthCheckInterval();
      startDataSyncInterval();

    } catch (error) {
      console.error("❌ Login failed - backend unavailable:", error);
      setIsBackendAvailable(false);
      setBackendError(error instanceof Error ? error.message : "Backend unavailable");
      throw error;
    }
  };

  const logout = async () => {
    console.log("🔴 Logout initiated");
    
    // STEP 1: Force sync any pending changes to server before logout
    console.log("📤 Syncing pending changes to server...");
    try {
      const syncSuccess = await sync.forceSyncAll(token || undefined);
      if (syncSuccess) {
        console.log("✅ All changes synced to server");
      } else {
        console.warn("⚠️ Some changes may not have synced - check server");
      }
    } catch (error) {
      console.warn("⚠️ Sync failed during logout:", error);
    }
    
    stopHealthCheckInterval();
    stopDataSyncInterval();
    
    // stop background sync processor
    try { sync.stopSyncProcessor(); } catch (_) {}
    
    // STEP 2: Clear all clinic-specific data from cache
    const logoutClinicId = doctor?.clinicId || doctor?.id;
    if (logoutClinicId) {
      console.log(`🧹 Clearing cached data for clinic: ${logoutClinicId}`);
      await storage.clearClinicData(logoutClinicId);
    }
    
    // STEP 3: Clear auth tokens and user state
    setToken(null);
    setDoctor(null);
    setCurrentClinicId(null);
    
    try {
      await Promise.all([
        AsyncStorage.removeItem("authToken"),
        AsyncStorage.removeItem("doctor"),
      ]);
      console.log("✅ Logout complete - data synced and cache cleared");
    } catch (error) {
      console.error("❌ Error during logout:", error);
    }
  };

  const updateDoctor = async (updates: Partial<Doctor>) => {
    if (doctor) {
      const updatedDoctor = { ...doctor, ...updates };
      setDoctor(updatedDoctor);
      await AsyncStorage.setItem("doctor", JSON.stringify(updatedDoctor));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!token && isBackendAvailable,
        isLoading,
        isBackendAvailable,
        backendError,
        doctor,
        token,
        authToken: token,
        login,
        logout,
        updateDoctor,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
