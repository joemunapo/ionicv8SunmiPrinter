import { createRouter, createWebHistory } from "@ionic/vue-router";
import { useAuth } from "@/components/useAuth";

const routes = [
  { path: "/", redirect: "/dashboard" },
  { path: "/login", component: () => import("../pages/LoginPage.vue") },

  {
    path: "/dashboard",
    component: () => import("../pages/DashboardPage.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/items",
    component: () => import("../pages/ItemsPage.vue"),
    meta: { requiresAuth: true },
  },

  {
    path: "/items/create",
    component: () => import("../pages/ItemCreatePage.vue"),
    meta: { requiresAuth: true },
  },

  // Temp placeholder pages
  {
    path: "/receipts",
    component: () => import("@/pages/PosPlaceholder.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/categories",
    component: () => import("@/pages/PosPlaceholder.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/customers",
    component: () => import("@/pages/PosPlaceholder.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/users",
    component: () => import("@/pages/PosPlaceholder.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/roles",
    component: () => import("@/pages/PosPlaceholder.vue"),
    meta: { requiresAuth: true },
  },

  {
    path: "/device",
    component: () => import("../pages/DevicePrinterPage.vue"),
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach(async (to, _from, next) => {
  const { ensureLoaded, isAuthenticated } = useAuth();
  await ensureLoaded();
  if (to.path === "/login" && isAuthenticated.value) return next("/dashboard");
  if (to.meta.requiresAuth && !isAuthenticated.value) return next("/login");
  next();
});

export default router;
