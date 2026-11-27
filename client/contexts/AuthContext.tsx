import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "@/lib/api";
import {
  setCurrentClinicId,
  setAuthToken,
  setDoctorContext,
  flushMissingClinicQueue,
  storage,
} from "@/lib/storage";
import type { Doctor } from "@/types";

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
  updateDoctor: (updates: Partial<Doctor>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_TOKEN_KEY = "authToken";
const DOCTOR_KEY = "doctor";
const AUTH_VALIDATION_INTERVAL_MS = 6 * 60 * 60 * 1000;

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
  const authValidationIntervalRef = React.useRef<NodeJS.Timeout | null>(null);

  const normalizeDoctor = (raw: any): Doctor => ({
    id: String(raw?.id || ""),
    name: String(raw?.name || raw?.username || "Unknown Doctor"),
    email: String(raw?.email || ""),
    specialization: String(raw?.specialization || "General"),
    clinicName: String(raw?.clinicName || ""),
    workingHours: String(raw?.workingHours || ""),
    contactInfo: String(raw?.contactInfo || raw?.phone || ""),
    photoUrl: raw?.photoUrl || raw?.avatarUrl,
    clinicId: raw?.clinicId,
    isDemo: raw?.isDemo === true,
    // Phase B (§5): per-user login identity. Demo sessions carry the
    // 'demo' pseudo-role; user sessions carry their users-row role.
    role: raw?.role || (raw?.isDemo === true ? "demo" : undefined),
    userId: raw?.userId || (raw?.isDemo === true ? undefined : raw?.id || undefined),
    mustChangePassword: raw?.mustChangePassword === true,
  });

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

  const stopAuthValidation = () => {
    if (authValidationIntervalRef.current) {
      clearInterval(authValidationIntervalRef.current);
      authValidationIntervalRef.current = null;
    }
  };

  const startAuthValidation = (authToken: string, doctorId: string) => {
    if (authValidationIntervalRef.current) return;
    authValidationIntervalRef.current = setInterval(async () => {
      try {
        const refreshed = await api.getDoctor(authToken, doctorId);
        if (refreshed) {
          const normalized = normalizeDoctor(refreshed);
          setDoctor(normalized);
          setDoctorContext(normalized);
          await AsyncStorage.setItem(DOCTOR_KEY, JSON.stringify(normalized));
        }
      } catch (error) {
        const status = (error as { status?: number })?.status;
        if (status === 401 || status === 403) {
          console.warn("🔴 Auth validation failed; clearing session.");
          await clearAuthState();
        } else {
          console.warn("⚠️ Auth validation failed (non-auth error):", error);
        }
      }
    }, AUTH_VALIDATION_INTERVAL_MS);
  };

  const startClinicIdRetry = (authToken: string, doctorId: string) => {
    if (clinicIdRetryRef.current) return;
    clinicIdRetryAttemptsRef.current = 0;

    clinicIdRetryRef.current = setInterval(async () => {
      clinicIdRetryAttemptsRef.current += 1;
      try {
        const refreshed = await api.getDoctor(authToken, doctorId);
        const clinicId = refreshed?.clinicId || refreshed?.id;
        if (clinicId) {
          const normalized = normalizeDoctor(refreshed);
          setDoctor(normalized);
          setDoctorContext(normalized);
          setCurrentClinicId(clinicId);
          await storage.setDoctor(normalized);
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

  const clearAuthState = async () => {
    setToken(null);
    setDoctor(null);
    setAuthToken(null);
    setDoctorContext(null);
    setCurrentClinicId(null);
    stopClinicIdRetry();
    stopAuthValidation();
    try {
      await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, DOCTOR_KEY]);
    } catch (error) {
      console.warn("Failed to clear auth storage:", error);
    }
  };

  useEffect(() => {
    checkAuth();
    return () => {
      stopHealthCheckInterval();
      stopClinicIdRetry();
      stopAuthValidation();
    };
  }, []);

  const checkAuth = async () => {
    let storedToken: string | null = null;
    let storedDoctor: Doctor | null = null;
    try {
      storedToken = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
      const doctorRaw = await AsyncStorage.getItem(DOCTOR_KEY);
      storedDoctor = doctorRaw ? (JSON.parse(doctorRaw) as Doctor) : null;

      if (storedToken && storedDoctor) {
        setToken(storedToken);
        setDoctor(storedDoctor);
        setAuthToken(storedToken);
        setDoctorContext(storedDoctor);
        setCurrentClinicId(storedDoctor.clinicId || storedDoctor.id || null);
        startAuthValidation(storedToken, storedDoctor.id);
      }

      // Check backend first
      await api.healthCheck();
      setIsBackendAvailable(true);
      setBackendError(null);
    } catch (error) {
      console.error("❌ Backend unavailable or auth check failed:", error);
      setIsBackendAvailable(false);
      setBackendError(error instanceof Error ? error.message : "Backend unavailable");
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
      const normalizedDoctor = normalizeDoctor(doctorData);
      const resolvedClinicId = normalizedDoctor.clinicId || normalizedDoctor.id || null;
      setCurrentClinicId(resolvedClinicId);
      if (resolvedClinicId) {
        console.log(`🏥 Switched to clinic: ${resolvedClinicId}`);
      } else {
        console.warn('⚠️  Doctor missing clinicId; writes will be queued and retried.');
        startClinicIdRetry(authToken, doctorData.id);
      }

      setDoctor(normalizedDoctor);
      setToken(authToken);
      setAuthToken(authToken);
      setDoctorContext(normalizedDoctor);
      await storage.setDoctor(normalizedDoctor);
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, authToken);
      await AsyncStorage.setItem(DOCTOR_KEY, JSON.stringify(normalizedDoctor));
      startAuthValidation(authToken, normalizedDoctor.id);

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
    // Phase B: revoke the session server-side (POST /api/auth/logout) so
    // the token stops working — previously logout only cleared local
    // state and the server session stayed valid until expiry. Local
    // state is cleared even if the backend is unreachable.
    if (token) {
      try {
        await api.logout(token);
      } catch (error) {
        console.warn("⚠️ Server logout failed; clearing local session anyway:", error);
      }
    }
    await clearAuthState();
  };

  const updateDoctor = async (updates: Partial<Doctor>) => {
    if (doctor) {
      const updatedDoctor = { ...doctor, ...updates };
      setDoctor(updatedDoctor);
      setDoctorContext(updatedDoctor);
      await storage.setDoctor(updatedDoctor);
      await AsyncStorage.setItem(DOCTOR_KEY, JSON.stringify(updatedDoctor));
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
