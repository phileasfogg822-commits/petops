import { QueryClient, QueryFunction } from "@tanstack/react-query";

/**
 * Gets the base URL for the Express API server
 * For web: dynamically detects based on current domain
 * For native: uses explicit env var or localhost fallback
 * @returns {string} The API base URL
 */
export function getApiUrl(): string {
  // Desktop (Phase A): the UI is always served by the bundled loopback
  // server, so the API is always same-origin — whatever port served us.
  // This removes the port coupling entirely (no EXPO_PUBLIC_API_URL).
  if (typeof window !== 'undefined' && window.location) {
    return window.location.origin;
  }

  // 2. For native app: use explicit env var if set
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // 3. Replit legacy support
  if (process.env.EXPO_PUBLIC_DOMAIN) {
    return `https://${process.env.EXPO_PUBLIC_DOMAIN}`;
  }

  // 4. Native fallback
  return "http://localhost:5002";
}

/** Read the stored local session token (AsyncStorage key set by AuthContext). */
async function getStoredToken(): Promise<string | null> {
  try {
    const { default: AsyncStorage } = await import("@react-native-async-storage/async-storage");
    return await AsyncStorage.getItem("authToken");
  } catch {
    return null;
  }
}

function withAuth(headers: Record<string, string>, token: string | null): Record<string, string> {
  return token ? { ...headers, Authorization: `Bearer ${token}` } : headers;
}
async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  route: string,
  data?: unknown | undefined,
): Promise<Response> {
  const baseUrl = getApiUrl();
  const url = new URL(route, baseUrl);

  const res = await fetch(url, {
    method,
    headers: withAuth(data ? { "Content-Type": "application/json" } : {}, await getStoredToken()),
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const baseUrl = getApiUrl();
    const url = new URL(queryKey.join("/") as string, baseUrl);

    const res = await fetch(url, {
      headers: withAuth({}, await getStoredToken()),
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
