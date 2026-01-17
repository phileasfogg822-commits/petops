import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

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
  doctor: Doctor | null;
  token: string | null;
  login: (doctor: Doctor, token: string) => void;
  logout: () => void;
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

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const storedToken = await AsyncStorage.getItem("authToken");
      const storedDoctor = await AsyncStorage.getItem("doctor");
      
      if (storedToken && storedDoctor) {
        setToken(storedToken);
        setDoctor(JSON.parse(storedDoctor));
      }
    } catch (error) {
      console.error("Error checking auth:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (doctorData: Doctor, authToken: string) => {
    setDoctor(doctorData);
    setToken(authToken);
    await AsyncStorage.setItem("authToken", authToken);
    await AsyncStorage.setItem("doctor", JSON.stringify(doctorData));
  };

  const logout = async () => {
    setDoctor(null);
    setToken(null);
    await AsyncStorage.removeItem("authToken");
    await AsyncStorage.removeItem("doctor");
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
        isAuthenticated: !!token,
        isLoading,
        doctor,
        token,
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
