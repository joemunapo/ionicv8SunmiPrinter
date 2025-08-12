<template>
    <ion-page>
        <ion-header translucent>
            <ion-toolbar>
                <ion-buttons slot="start">
                    <ion-menu-button />
                </ion-buttons>
                <ion-title>Dashboard</ion-title>
            </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding" fullscreen>
            <ion-refresher slot="fixed" @ionRefresh="doRefresh">
                <ion-refresher-content />
            </ion-refresher>

            <div class="kpis">
                <ion-card>
                    <ion-card-header
                        ><ion-card-subtitle
                            >Gross Sales (This Month)</ion-card-subtitle
                        ></ion-card-header
                    >
                    <ion-card-content
                        ><div class="kpi">
                            {{ money(stats?.gross_sales) }}
                        </div></ion-card-content
                    >
                </ion-card>

                <ion-card>
                    <ion-card-header
                        ><ion-card-subtitle
                            >Total Profit (This Month)</ion-card-subtitle
                        ></ion-card-header
                    >
                    <ion-card-content
                        ><div class="kpi">
                            {{ money(stats?.total_profit) }}
                        </div></ion-card-content
                    >
                </ion-card>

                <ion-card>
                    <ion-card-header
                        ><ion-card-subtitle
                            >Total Sales (This Month)</ion-card-subtitle
                        ></ion-card-header
                    >
                    <ion-card-content
                        ><div class="kpi">
                            {{ stats?.sales_count ?? 0 }}
                        </div></ion-card-content
                    >
                </ion-card>

                <ion-card>
                    <ion-card-header
                        ><ion-card-subtitle
                            >Items Low on Stock</ion-card-subtitle
                        ></ion-card-header
                    >
                    <ion-card-content
                        ><div class="kpi">
                            {{ stats?.low_stock_items ?? 0 }}
                        </div></ion-card-content
                    >
                </ion-card>
            </div>

            <div class="grid">
                <ion-card>
                    <ion-card-header
                        ><ion-card-title
                            >Sales & Profit (Last 30 Days)</ion-card-title
                        ></ion-card-header
                    >
                    <ion-card-content>
                        <line-chart
                            v-if="salesChart"
                            :labels="salesChart.labels"
                            :datasets="salesChart.datasets"
                        />
                        <ion-skeleton-text
                            v-else
                            animated
                            style="height: 260px"
                        />
                    </ion-card-content>
                </ion-card>

                <ion-card>
                    <ion-card-header
                        ><ion-card-title
                            >Top 5 Best-Selling Items (Last 30
                            Days)</ion-card-title
                        ></ion-card-header
                    >
                    <ion-card-content>
                        <bar-chart
                            v-if="bestSelling.length"
                            :labels="bestSelling.map((i) => i.item_name)"
                            :data="bestSelling.map((i) => i.total_quantity)"
                            label="Quantity Sold"
                        />
                        <ion-skeleton-text
                            v-else
                            animated
                            style="height: 260px"
                        />
                    </ion-card-content>
                </ion-card>
            </div>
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
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardContent,
    IonCardTitle,
    IonRefresher,
    IonRefresherContent,
    IonSkeletonText,
} from "@ionic/vue";
import LineChart from "@/components/charts/LineChart.vue";
import BarChart from "@/components/charts/BarChart.vue";
import { onMounted, computed } from "vue";
import { useReports } from "@/components/useReports";

const { fetchAll, stats, salesChart, bestSelling } = useReports();
const money = (v?: number | null) =>
    (v ?? 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
onMounted(() => fetchAll(true));

async function doRefresh(ev: CustomEvent) {
    await fetchAll(true);
    // @ts-ignore
    ev.target.complete();
}

const hasData = computed(() => !!stats);
</script>

<style scoped>
.kpis {
    display: grid;
    gap: 12px;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    margin-bottom: 12px;
}
.kpi {
    font-size: 1.8rem;
    font-weight: 800;
}
.grid {
    display: grid;
    gap: 12px;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
}
</style>
