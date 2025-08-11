import { createRouter, createWebHistory } from "@ionic/vue-router";

const routes = [
  { path: "/", redirect: "/dashboard" },
  { path: "/dashboard", component: () => import("../pages/DashboardPage.vue") },
  { path: "/items", component: () => import("../pages/ItemsPage.vue") },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
