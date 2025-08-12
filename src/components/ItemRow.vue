<template>
    <ion-item :detail="false" lines="full" class="item-row">
        <div slot="start" class="thumb">
            <img
                :src="currentSrc"
                :alt="item.name"
                @error="onImgError"
                loading="lazy"
                decoding="async"
            />
            <ion-icon
                v-if="useIcon"
                :icon="cubeOutline"
                class="fallback-icon"
            />
        </div>

        <ion-label>
            <div class="name">{{ item.name }}</div>
            <div class="sub">SKU: {{ item.sku }}</div>

            <ion-chip v-if="item.category?.name" size="small" color="tertiary">
                <ion-label>{{ item.category.name }}</ion-label>
            </ion-chip>
        </ion-label>

        <div class="right">
            <div class="price">{{ money(item.price) }}</div>
            <div class="stock" :class="{ off: !item.track_stock }">
                <ion-icon
                    :icon="
                        item.track_stock
                            ? checkmarkCircleOutline
                            : closeCircleOutline
                    "
                />
                <span class="stock-text">
                    {{ stockText }}
                </span>
            </div>
        </div>
    </ion-item>
</template>

<script setup lang="ts">
import { IonItem, IonLabel, IonChip, IonIcon } from "@ionic/vue";
import { computed, ref } from "vue";
import {
    cubeOutline,
    checkmarkCircleOutline,
    closeCircleOutline,
} from "ionicons/icons";

type Item = {
    id: string;
    name: string;
    sku: string;
    price: string | number;
    uom?: string | null;
    track_stock: boolean;
    current_stock?: number | null;
    image_url?: string | null;
    category?: { id: string; name: string } | null;
};

const props = defineProps<{ item: Item }>();

/** SVG data URI placeholder so we never show a broken image */
const FALLBACK =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2a2a"/><stop offset="1" stop-color="#1e1e1e"/></linearGradient></defs>
      <rect width="24" height="24" rx="6" fill="url(#g)"/>
    </svg>`,
    );

const errored = ref(false);
const hasSrc = computed(() => !!props.item.image_url && !errored.value);
const currentSrc = computed(() =>
    hasSrc.value ? props.item.image_url! : FALLBACK,
);
const useIcon = computed(() => !hasSrc.value);

function onImgError() {
    errored.value = true;
}

function money(v: string | number | null | undefined) {
    const n = typeof v === "string" ? parseFloat(v) : (v ?? 0);
    return n.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

const stockText = computed(() => {
    if (!props.item.track_stock) return "No tracking";
    const qty = props.item.current_stock ?? 0;
    const u = props.item.uom ?? "";
    if (u && u !== "each") return `${qty.toLocaleString()} ${u}`;
    return `${qty.toLocaleString()} in stock`;
});
</script>

<style scoped>
.item-row {
    --padding-start: 12px;
    --inner-padding-end: 12px;
    --min-height: 72px;
}
.thumb {
    position: relative;
    width: 52px;
    height: 52px;
    border-radius: 12px;
    overflow: hidden;
    background: #1f1f1f;
    display: grid;
    place-items: center;
}
.thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}
.fallback-icon {
    position: absolute;
    font-size: 22px;
    opacity: 0.8;
}
.name {
    font-weight: 700;
    margin-bottom: 2px;
}
.sub {
    opacity: 0.7;
    font-size: 0.9rem;
}
.right {
    margin-left: auto;
    text-align: right;
    min-width: 110px;
}
.price {
    font-weight: 800;
}
.stock {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    opacity: 0.9;
}
.stock.off {
    opacity: 0.6;
}
.stock :deep(svg) {
    transform: translateY(1px);
}
.stock-text {
    font-size: 0.86rem;
}
</style>
