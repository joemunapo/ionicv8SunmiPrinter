<template>
  <ion-modal :is-open="isOpen" @didDismiss="$emit('close')">
    <ion-header translucent>
      <ion-toolbar>
        <ion-title>Add Item</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="$emit('close')">Close</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-list>
        <ion-item>
          <ion-input label="Name" label-placement="floating" v-model="name" />
        </ion-item>
        <ion-item>
          <ion-input type="number" label="Price" label-placement="floating" v-model.number="price" />
        </ion-item>
        <ion-item>
          <ion-input type="number" label="Quantity" label-placement="floating" v-model.number="qty" />
        </ion-item>
        <ion-item lines="none" class="ion-text-center ion-padding">
          <ion-avatar v-if="photo" style="width:96px;height:96px;margin:auto;">
            <img :src="photo" />
          </ion-avatar>
        </ion-item>
        <ion-button expand="block" @click="takePhoto">Take Photo</ion-button>
      </ion-list>

      <ion-button expand="block" class="ion-margin-top" :disabled="!canSave" @click="save">
        Save
      </ion-button>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import {
  IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonContent, IonList, IonItem, IonInput, IonAvatar
} from '@ionic/vue';
import { ref, computed } from 'vue';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { useItems } from '../composables/useItems';

defineProps<{ isOpen: boolean }>();
defineEmits<{ (e: 'close'): void }>();

const name = ref(''); const price = ref<number | null>(null); const qty = ref<number | null>(1);
const photo = ref<string | undefined>(undefined);
const { add } = useItems();

const canSave = computed(() => name.value && price.value != null && qty.value != null);

async function takePhoto() {
  const img = await Camera.getPhoto({
    quality: 60,
    allowEditing: false,
    resultType: CameraResultType.DataUrl,
    source: CameraSource.Prompt,
  });
  photo.value = img.dataUrl!;
}

async function save() {
  await add({
    name: name.value,
    price: Number(price.value),
    qty: Number(qty.value),
    photo: photo.value,
  });
  name.value = ''; price.value = null; qty.value = 1; photo.value = undefined;
  // close modal
  const ev = new CustomEvent('close');
  // @ts-ignore
  emit('close');
}
</script>
