<template>
    <ion-page>
        <ion-content class="ion-padding ion-text-center" fullscreen>
            <div class="wrap">
                <ion-card>
                    <ion-card-header>
                        <ion-card-title>Sign in</ion-card-title>
                    </ion-card-header>

                    <ion-card-content>
                        <form @submit.prevent="onSubmit">
                            <ion-item>
                                <ion-input
                                    label="Email"
                                    label-placement="floating"
                                    type="email"
                                    autocomplete="email"
                                    v-model="email"
                                    required
                                />
                            </ion-item>

                            <ion-item class="ion-margin-top">
                                <ion-input
                                    :type="show ? 'text' : 'password'"
                                    label="Password"
                                    label-placement="floating"
                                    autocomplete="current-password"
                                    v-model="password"
                                    required
                                />
                                <ion-button
                                    slot="end"
                                    fill="clear"
                                    type="button"
                                    @click="show = !show"
                                >
                                    <ion-icon :icon="show ? eyeOff : eye" />
                                </ion-button>
                            </ion-item>

                            <ion-text
                                color="danger"
                                v-if="error"
                                class="ion-margin-top"
                            >
                                {{ error }}
                            </ion-text>

                            <ion-button
                                class="ion-margin-top"
                                expand="block"
                                type="submit"
                                :disabled="loading"
                            >
                                <ion-spinner
                                    v-if="loading"
                                    name="lines-small"
                                    class="ion-margin-end"
                                />
                                Sign in
                            </ion-button>
                        </form>
                    </ion-card-content>
                </ion-card>
            </div>
        </ion-content>
    </ion-page>
</template>

<script setup lang="ts">
import {
    IonPage,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonItem,
    IonInput,
    IonButton,
    IonIcon,
    IonText,
    IonSpinner,
} from "@ionic/vue";
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { eye, eyeOff } from "ionicons/icons";
import { useAuth } from "@/components/useAuth";

const router = useRouter();
const { login, loading, error, ensureLoaded, isAuthenticated } = useAuth();

const email = ref("");
const password = ref("");
const show = ref(false);

// IMPORTANT: no top-level await; do it onMounted
onMounted(async () => {
    await ensureLoaded();
    if (isAuthenticated.value) router.replace("/dashboard");
});

async function onSubmit() {
    if (loading.value) return;
    const ok = await login(email.value.trim(), password.value);
    if (ok) router.replace("/dashboard");
}
</script>

<style scoped>
.wrap {
    min-height: 100%;
    display: grid;
    place-items: center;
}
ion-card {
    width: 100%;
    max-width: 420px;
}
</style>
