<template>
    <ion-page>
        <ion-header translucent>
            <ion-toolbar>
                <ion-buttons slot="start">
                    <!-- Shows only when there is NO history -->
                    <ion-menu-button v-show="!canGoBack" />
                </ion-buttons>

                <ion-title>{{ heading }}</ion-title>
            </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding" fullscreen>
            <ion-card>
                <ion-card-header>
                    <ion-card-title>{{ heading }}</ion-card-title>
                </ion-card-header>
                <ion-card-content>
                    <p class="ion-text-medium">
                        Placeholder page. Wire this to your API next.
                    </p>
                </ion-card-content>
            </ion-card>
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
    IonMenuButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    useIonRouter,
    onIonViewWillEnter,
} from "@ionic/vue";
import { ref, computed, onMounted, watch } from "vue";
import { useRoute } from "vue-router";

const props = defineProps<{ title?: string }>();

const route = useRoute();
const ionRouter = useIonRouter();

const canGoBack = ref(false);
const updateCanGoBack = () => (canGoBack.value = ionRouter.canGoBack());

onMounted(updateCanGoBack);
onIonViewWillEnter(updateCanGoBack);
// also update on route change
watch(() => route.fullPath, updateCanGoBack);

const heading = computed(() => {
    if (props.title) return props.title;
    // derive a nice title from the path, e.g. /best-selling-items -> Best Selling Items
    const seg = route.path.replace(/^\//, "");
    return seg
        ? seg
              .split("/")
              .pop()!
              .replace(/-/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase())
        : "Page";
});
</script>

<style scoped>
/* optional: subtle card spacing */
ion-card {
    margin-top: 12px;
}
</style>
