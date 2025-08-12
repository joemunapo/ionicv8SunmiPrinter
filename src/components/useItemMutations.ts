import { ref } from "vue";
import { api } from "@/components/useAuth";

export type CreateItemPayload = {
  category_id: string;
  name: string;
  sku: string;
  uom: "each" | "kg" | "g" | "l" | "ml" | "m" | "cm";
  description?: string;
  price: number;
  track_stock: boolean;
  imageFile?: File | null;
  details?: Record<string, string>;
};

export function useItemMutations() {
  const creating = ref(false);
  const error = ref<string | null>(null);

  async function createItem(p: CreateItemPayload) {
    creating.value = true;
    error.value = null;

    const form = new FormData();
    form.append("category_id", p.category_id);
    form.append("name", p.name);
    form.append("sku", p.sku);
    form.append("uom", p.uom);
    form.append("price", String(p.price));
    form.append("track_stock", p.track_stock ? "1" : "0");
    if (p.description) form.append("description", p.description);
    if (p.imageFile) form.append("image", p.imageFile);
    if (p.details && Object.keys(p.details).length) {
      form.append("details", JSON.stringify(p.details));
    }

    try {
      const { data } = await api.post("/api/v1/items", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    } catch (e: any) {
      error.value =
        e?.response?.data?.message ||
        e?.response?.data?.errors?.sku?.[0] ||
        "Failed to create item";
      throw e;
    } finally {
      creating.value = false;
    }
  }

  return { creating, error, createItem };
}
