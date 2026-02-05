import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { api } from "@/lib/api";
import {
  setCurrentClinicId,
  setAuthToken,
  setDoctorContext,
  flushMissingClinicQueue,
  storage,
} from "@/lib/storage";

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
  const clinicIdRetryRef = React.useRef<NodeJS.Timeout | null>(null);
  const clinicIdRetryAttemptsRef = React.useRef(0);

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

  const stopClinicIdRetry = () => {
    if (clinicIdRetryRef.current) {
      clearInterval(clinicIdRetryRef.current);
      clinicIdRetryRef.current = null;
    }
    clinicIdRetryAttemptsRef.current = 0;
  };

  const startClinicIdRetry = (authToken: string, doctorId: string) => {
    if (clinicIdRetryRef.current) return;
    clinicIdRetryAttemptsRef.current = 0;

    clinicIdRetryRef.current = setInterval(async () => {
      clinicIdRetryAttemptsRef.current += 1;
      try {
        const refreshed = await api.getDoctor(authToken, doctorId);
        const clinicId = refreshed?.clinicId;
        if (clinicId) {
          setDoctor(refreshed);
          setDoctorContext(refreshed);
          setCurrentClinicId(clinicId);
          await storage.setDoctor(refreshed);
          await flushMissingClinicQueue();
          console.info('✅ clinicId resolved after retry; queued writes sent.');
          stopClinicIdRetry();
        } else {
          console.warn('⚠️ clinicId still missing; retrying...', {
            attempts: clinicIdRetryAttemptsRef.current,
          });
        }
      } catch (error) {
        console.warn('⚠️ clinicId retry failed:', error);
      }

      if (clinicIdRetryAttemptsRef.current >= 10) {
        console.warn('⚠️ clinicId retry limit reached; queued writes remain pending.');
        stopClinicIdRetry();
      }
    }, 10000);
  };

  // Force logout when backend is unavailable
  const forceLogout = async () => {
    console.log("🔴 Forcing logout due to backend unavailability");
    setToken(null);
    setDoctor(null);
    setIsBackendAvailable(false);
    setAuthToken(null);
    setDoctorContext(null);
    setCurrentClinicId(null);
    stopClinicIdRetry();
  };

  useEffect(() => {
    checkAuth();
    return () => {
      stopHealthCheckInterval();
      stopClinicIdRetry();
    };
  }, []);

  const checkAuth = async () => {
    try {
      // Check backend first
      await api.healthCheck();
      setIsBackendAvailable(true);
      setBackendError(null);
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
      const resolvedClinicId = doctorData.clinicId || null;
      setCurrentClinicId(resolvedClinicId);
      if (resolvedClinicId) {
        console.log(`🏥 Switched to clinic: ${resolvedClinicId}`);
      } else {
        console.warn('⚠️  Doctor missing clinicId; writes will be queued and retried.');
        startClinicIdRetry(authToken, doctorData.id);
      }

      setDoctor(doctorData);
      setToken(authToken);
      setAuthToken(authToken);
      setDoctorContext(doctorData);
      await storage.setDoctor(doctorData);

      // Start health checks after successful login
      startHealthCheckInterval();
      await flushMissingClinicQueue();

    } catch (error) {
      console.error("❌ Login failed - backend unavailable:", error);
      setIsBackendAvailable(false);
      setBackendError(error instanceof Error ? error.message : "Backend unavailable");
      throw error;
    }
  };

  const logout = async () => {
    console.log("🔴 Logout initiated");
    stopHealthCheckInterval();
    stopClinicIdRetry();
    setToken(null);
    setDoctor(null);
    setAuthToken(null);
    setDoctorContext(null);
    setCurrentClinicId(null);
  };

  const updateDoctor = async (updates: Partial<Doctor>) => {
    if (doctor) {
      const updatedDoctor = { ...doctor, ...updates };
      setDoctor(updatedDoctor);
      setDoctorContext(updatedDoctor);
      await storage.setDoctor(updatedDoctor);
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
