import { ref, computed } from "vue";
import axios from "axios";
import { Preferences } from "@capacitor/preferences";

const KEY = "xash-pos-token";
const KEY_USER = "xash-pos-user";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

const token = ref<string | null>(null);
const user = ref<{ name?: string; email?: string } | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);
let loaded = false;

function setAuthHeader(t?: string | null) {
  if (t) api.defaults.headers.common["Authorization"] = `Bearer ${t}`;
  else delete api.defaults.headers.common["Authorization"];
}

async function ensureLoaded() {
  if (loaded) return;
  const t = await Preferences.get({ key: KEY });
  const u = await Preferences.get({ key: KEY_USER });
  token.value = t.value ?? null;
  user.value = u.value ? JSON.parse(u.value) : null;
  setAuthHeader(token.value);
  loaded = true;
}

async function login(email: string, password: string) {
  loading.value = true;
  error.value = null;
  try {
    const { data } = await api.post("/api/v1/login", { email, password });
    token.value = data.token;
    setAuthHeader(token.value);
    await Preferences.set({ key: KEY, value: token.value! });

    // store at least the email for menu
    user.value = { email };
    await Preferences.set({ key: KEY_USER, value: JSON.stringify(user.value) });

    // Optional: hydrate name if your API supports it
    try {
      const me = await api.get("/api/v1/me");
      user.value = { ...user.value, ...me.data };
      await Preferences.set({
        key: KEY_USER,
        value: JSON.stringify(user.value),
      });
    } catch {}
    return true;
  } catch (e: any) {
    error.value =
      e?.response?.data?.errors?.email?.[0] ||
      e?.response?.data?.message ||
      "Login failed";
    return false;
  } finally {
    loading.value = false;
  }
}

async function logout() {
  await Preferences.remove({ key: KEY });
  await Preferences.remove({ key: KEY_USER });
  token.value = null;
  user.value = null;
  setAuthHeader(null);
}

export function useAuth() {
  return {
    token,
    user,
    loading,
    error,
    isAuthenticated: computed(() => !!token.value),
    ensureLoaded,
    login,
    logout,
  };
}
