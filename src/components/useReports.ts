import { ref } from "vue";
import { api } from "@/components/useAuth";

export function useReports() {
  const loading = ref(false);
  const error = ref<string | null>(null);

  const stats = ref<{
    gross_sales: number;
    total_profit: number;
    sales_count: number;
    sales_percentage_change: number;
    low_stock_items: number;
  } | null>(null);

  const salesChart = ref<{
    labels: string[];
    datasets: { label: string; data: number[] }[];
  } | null>(null);
  const bestSelling = ref<{ item_name: string; total_quantity: number }[]>([]);

  async function fetchStats(includeEmployees = true) {
    loading.value = true;
    error.value = null;
    try {
      const { data } = await api.get("/api/v1/reports/stats", {
        params: { include_employees: includeEmployees },
      });
      stats.value = data;
    } catch (e: any) {
      error.value = e?.response?.data?.message || "Failed to load stats";
    } finally {
      loading.value = false;
    }
  }

  async function fetchSalesChart(includeEmployees = true) {
    try {
      const { data } = await api.get("/api/v1/reports/sales-chart", {
        params: { include_employees: includeEmployees },
      });
      salesChart.value = data;
    } catch (e) {}
  }

  async function fetchBestSelling(includeEmployees = true) {
    try {
      const { data } = await api.get("/api/v1/reports/best-selling-items", {
        params: { include_employees: includeEmployees },
      });
      bestSelling.value = data;
    } catch (e) {}
  }

  async function fetchAll(includeEmployees = true) {
    await Promise.all([
      fetchStats(includeEmployees),
      fetchSalesChart(includeEmployees),
      fetchBestSelling(includeEmployees),
    ]);
  }

  return { loading, error, stats, salesChart, bestSelling, fetchAll };
}
