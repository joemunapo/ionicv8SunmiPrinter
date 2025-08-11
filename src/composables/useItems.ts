import { reactive, computed } from "vue";
import { Preferences } from "@capacitor/preferences";

export type Item = {
  id: string;
  name: string;
  price: number;
  qty: number;
  photo?: string; // base64
  createdAt: number;
};

const STATE = reactive<{ items: Item[]; loaded: boolean }>({
  items: [],
  loaded: false,
});

const KEY = "xash-pos-items";

async function load() {
  if (STATE.loaded) return;
  const { value } = await Preferences.get({ key: KEY });
  STATE.items = value ? JSON.parse(value) : [];
  STATE.loaded = true;
}

async function persist() {
  await Preferences.set({ key: KEY, value: JSON.stringify(STATE.items) });
}

export function useItems() {
  const totalCount = computed(() => STATE.items.length);
  const totalQty = computed(() => STATE.items.reduce((s, i) => s + i.qty, 0));
  const totalValue = computed(() =>
    STATE.items.reduce((s, i) => s + i.qty * i.price, 0),
  );

  async function add(item: Omit<Item, "id" | "createdAt">) {
    await load();
    STATE.items.unshift({
      ...item,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    });
    await persist();
  }

  async function remove(id: string) {
    await load();
    STATE.items = STATE.items.filter((i) => i.id !== id);
    await persist();
  }

  async function all() {
    await load();
    return STATE.items;
  }

  return { STATE, all, add, remove, totalCount, totalQty, totalValue };
}
