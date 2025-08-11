<template>
  <ion-page>
    <ion-header translucent>
      <ion-toolbar>
        <ion-title>Items</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content fullscreen>
      <ion-list>
        <ion-item v-for="i in items" :key="i.id" lines="full">
          <ion-avatar slot="start" v-if="i.photo">
            <img :src="i.photo" alt="item photo" />
          </ion-avatar>

          <ion-label>
            <h2>{{ i.name }}</h2>
            <p>Qty {{ i.qty }} • ${{ i.price.toFixed(2) }}</p>
          </ion-label>

          <ion-badge slot="end">
            ${{ (i.qty * i.price).toFixed(2) }}
          </ion-badge>

          <ion-button
            slot="end"
            fill="clear"
            color="danger"
            @click="remove(i.id)"
          >
            Delete
          </ion-button>
        </ion-item>
      </ion-list>

      <!-- Add FAB -->
      <ion-fab slot="fixed" horizontal="end" vertical="bottom">
        <ion-fab-button @click="open = true">
          <ion-icon :icon="add" />
        </ion-fab-button>
      </ion-fab>

      <!-- Modal -->
      <add-item-modal :is-open="open" @close="open = false" />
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
  IonList,
  IonItem,
  IonLabel,
  IonBadge,
  IonFab,
  IonFabButton,
  IonIcon,
  IonAvatar,
  IonButton,
} from '@ionic/vue';

import { ref, onMounted, computed } from 'vue';
import { add } from 'ionicons/icons'; // plus icon
import AddItemModal from '../components/AddItemModal.vue';
import { useItems } from '../composables/useItems';

const open = ref(false);

const { STATE, all, remove } = useItems();
const items = computed(() => STATE.items); // stays reactive

onMounted(all);
</script>
