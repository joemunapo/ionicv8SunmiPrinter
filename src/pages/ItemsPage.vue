<template>
    <ion-page>
        <ion-header translucent>
            <ion-toolbar>
                <ion-buttons slot="start">
                    <ion-back-button
                        v-if="canGoBack"
                        defaultHref="/dashboard"
                    />
                    <ion-menu-button v-else />
                </ion-buttons>
                <ion-title>Items</ion-title>
                <ion-buttons slot="end">
                    <ion-toggle
                        justify="space-between"
                        :checked="includeEmployees"
                        @ionChange="onToggleInclude"
                    >
                        Include employees
                    </ion-toggle>
                </ion-buttons>
            </ion-toolbar>
        </ion-header>

        <ion-content fullscreen>
            <ion-refresher slot="fixed" @ionRefresh="refresh">
                <ion-refresher-content />
            </ion-refresher>

            <ion-searchbar
                placeholder="Search name or SKU"
                :debounce="180"
                v-model="q"
            />

            <!-- Skeleton for first load -->
            <div v-if="loading && items.length === 0" class="ion-padding">
                <ion-skeleton-text
                    animated
                    style="height: 72px"
                    class="ion-margin-bottom"
                />
                <ion-skeleton-text
                    animated
                    style="height: 72px"
                    class="ion-margin-bottom"
                />
                <ion-skeleton-text animated style="height: 72px" />
            </div>

            <ion-list v-else>
                <item-row v-for="it in filtered" :key="it.id" :item="it" />
            </ion-list>

            <div class="pager ion-padding">
                <ion-button
                    size="small"
                    fill="outline"
                    :disabled="meta.current_page <= 1 || loading"
                    @click="go(meta.current_page - 1)"
                >
                    Prev
                </ion-button>
                <div class="pageinfo">
                    Page {{ meta.current_page }} of {{ meta.last_page }}
                </div>
                <ion-button
                    size="small"
                    fill="outline"
                    :disabled="meta.current_page >= meta.last_page || loading"
                    @click="go(meta.current_page + 1)"
                >
                    Next
                </ion-button>
            </div>

            <div class="fab-spacer" aria-hidden="true"></div>

            <ion-fab
                slot="fixed"
                horizontal="end"
                vertical="bottom"
                class="fab"
            >
                <ion-fab-button @click="goCreate" aria-label="Add item">
                    <ion-icon :icon="addOutline" />
                </ion-fab-button>
            </ion-fab>

            <ion-toast
                :is-open="!!error"
                :message="error || ''"
                color="danger"
                duration="2200"
                @didDismiss="error = null"
            />
        </ion-content>
    </ion-page>
</template>

<script setup lang="ts">
import {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonMenuButton,
    IonList,
    IonRefresher,
    IonRefresherContent,
    IonSkeletonText,
    IonButton,
    IonToast,
    IonToggle,
    IonFab,
    IonFabButton,
    IonIcon,
    IonSearchbar,
} from "@ionic/vue";
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useIonRouter, onIonViewWillEnter } from "@ionic/vue";
import { addOutline } from "ionicons/icons";
import { useItemsApi } from "@/components/useItemsApi";
import ItemRow from "@/components/ItemRow.vue";

const router = useRouter();
const ionRouter = useIonRouter();
const canGoBack = ref(false);
const updateBack = () => (canGoBack.value = ionRouter.canGoBack());
onMounted(updateBack);
onIonViewWillEnter(updateBack);

const goCreate = () => router.push({ path: "/items/create" });

const { items, meta, loading, error, includeEmployees, fetchItems, go } =
    useItemsApi();
const q = ref("");

onMounted(() => fetchItems(1));

function onToggleInclude(ev: CustomEvent) {
    // @ts-ignore
    includeEmployees.value = !!ev.detail.checked;
    fetchItems(1);
}

async function refresh(ev: CustomEvent) {
    await fetchItems(meta.value.current_page || 1);
    // @ts-ignore
    ev.target.complete();
}

const filtered = computed(() => {
    if (!q.value) return items.value;
    const s = q.value.toLowerCase();
    return items.value.filter(
        (it) =>
            it.name.toLowerCase().includes(s) ||
            (it.sku || "").toLowerCase().includes(s),
    );
});
</script>

<style scoped>
.pager {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding-right: 96px; /* ≈ FAB width + breathing room */
}
.pageinfo {
    opacity: 0.8;
}

.fab {
    /* lift FAB above bottom chrome/safe area */
    right: 16px;
    bottom: calc(24px + env(safe-area-inset-bottom));
    z-index: 20;
}

.fab-spacer {
    /* ensures content never hides under the FAB */
    height: calc(96px + env(safe-area-inset-bottom));
}
</style>
