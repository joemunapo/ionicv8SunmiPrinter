<template>
  <ion-page>
    <ion-header translucent>
      <ion-toolbar>
        <ion-title>Xash POS</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="grid">
        <ion-card>
          <ion-card-header><ion-card-title>Total Items</ion-card-title></ion-card-header>
          <ion-card-content class="kpi">{{ totalCount }}</ion-card-content>
        </ion-card>
        <ion-card>
          <ion-card-header><ion-card-title>Total Quantity</ion-card-title></ion-card-header>
          <ion-card-content class="kpi">{{ totalQty }}</ion-card-content>
        </ion-card>
        <ion-card>
          <ion-card-header><ion-card-title>Inventory Value</ion-card-title></ion-card-header>
          <ion-card-content class="kpi">${{ totalValue.toFixed(2) }}</ion-card-content>
        </ion-card>
      </div>

      <ion-list inset class="ion-margin-top">
        <ion-list-header>Latest</ion-list-header>
        <ion-item v-for="i in latest" :key="i.id">
          <ion-label>
            <h2>{{ i.name }}</h2>
            <p>{{ new Date(i.createdAt).toLocaleString() }}</p>
          </ion-label>
          <ion-badge slot="end">${{ (i.qty * i.price).toFixed(2) }}</ion-badge>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonList, IonListHeader, IonItem, IonLabel, IonBadge
} from '@ionic/vue';
import { computed, onMounted } from 'vue';
import { useItems } from '../composables/useItems';

const { STATE, all, totalCount, totalQty, totalValue } = useItems();
onMounted(all);
const latest = computed(() => STATE.items.slice(0, 5));
</script>

<style scoped>
.grid { display:grid; gap:12px; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); }
.kpi { font-size:2rem; font-weight:700; text-align:center; }
</style>
