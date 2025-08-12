import { ref } from "vue";
import { api } from "@/components/useAuth";

export type Item = {
  id: string;
  name: string;
  sku: string;
  description?: string | null;
  price: string | number;
  cost?: string | number | null;
  uom?: string | null; // each, kg, g, l, ml, m, cm
  track_stock: boolean;
  current_stock?: number | null;
  image_url?: string | null;
  category?: { id: string; name: string } | null;
};

export type PaginationMeta = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

const defaultMeta: PaginationMeta = {
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
};

export function useItemsApi() {
  const items = ref<Item[]>([]);
  const meta = ref<PaginationMeta>({ ...defaultMeta });
  const loading = ref(false);
  const error = ref<string | null>(null);
  const includeEmployees = ref(true);

  async function fetchItems(page = 1) {
    loading.value = true;
    error.value = null;
    try {
      const { data } = await api.get("/api/v1/items", {
        params: { include_employees: includeEmployees.value, page },
      });
      items.value = data.data ?? data.items ?? [];
      meta.value = data.meta
        ? {
            current_page: data.meta.current_page,
            last_page: data.meta.last_page,
            per_page: data.meta.per_page,
            total: data.meta.total,
          }
        : {
            ...defaultMeta,
            per_page: items.value.length,
            total: items.value.length,
          };
    } catch (e: any) {
      error.value = e?.response?.data?.message || "Failed to load items";
    } finally {
      loading.value = false;
    }
  }

  function go(page: number) {
    if (page < 1 || page > meta.value.last_page) return;
    fetchItems(page);
  }

  return { items, meta, loading, error, includeEmployees, fetchItems, go };
}
