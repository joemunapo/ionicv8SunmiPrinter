<template>
    <ion-app>
        <ion-split-pane v-if="!onLogin" content-id="main">
            <!-- Side Menu -->
            <ion-menu content-id="main" type="overlay">
                <ion-header translucent>
                    <ion-toolbar>
                        <ion-title>Xash POS</ion-title>
                    </ion-toolbar>
                </ion-header>

                <ion-content>
                    <!-- User card -->
                    <div class="user-card ion-padding">
                        <div class="avatar">{{ initials }}</div>
                        <div class="meta">
                            <div class="name">{{ displayName }}</div>
                            <div class="email">{{ user?.email }}</div>
                        </div>
                    </div>

                    <ion-list>
                        <ion-list-header>Sales</ion-list-header>
                        <ion-menu-toggle :auto-hide="false">
                            <ion-item
                                router-link="/dashboard"
                                router-direction="root"
                                :detail="false"
                            >
                                <ion-icon
                                    :icon="speedometerOutline"
                                    slot="start"
                                />
                                <ion-label>Dashboard</ion-label>
                            </ion-item>

                            <ion-item
                                router-link="/receipts"
                                router-direction="root"
                                :detail="false"
                            >
                                <ion-icon :icon="receiptOutline" slot="start" />
                                <ion-label>Receipts</ion-label>
                            </ion-item>
                        </ion-menu-toggle>

                        <ion-list-header>Catalogue</ion-list-header>
                        <ion-menu-toggle :auto-hide="false">
                            <ion-item
                                router-link="/items"
                                router-direction="root"
                                :detail="false"
                            >
                                <ion-icon :icon="cubeOutline" slot="start" />
                                <ion-label>Items</ion-label>
                            </ion-item>

                            <ion-item
                                router-link="/categories"
                                router-direction="root"
                                :detail="false"
                            >
                                <ion-icon
                                    :icon="pricetagOutline"
                                    slot="start"
                                />
                                <ion-label>Categories</ion-label>
                            </ion-item>
                        </ion-menu-toggle>

                        <ion-list-header
                            >People & Relationships</ion-list-header
                        >
                        <ion-menu-toggle :auto-hide="false">
                            <ion-item
                                router-link="/customers"
                                router-direction="root"
                                :detail="false"
                            >
                                <ion-icon :icon="peopleOutline" slot="start" />
                                <ion-label>Customers</ion-label>
                            </ion-item>
                        </ion-menu-toggle>

                        <ion-list-header>Device</ion-list-header>
                        <ion-menu-toggle :auto-hide="false">
                            <ion-item
                                router-link="/device"
                                router-direction="root"
                                :detail="false"
                            >
                                <ion-icon :icon="printOutline" slot="start" />
                                <ion-label>Device & Printer</ion-label>
                            </ion-item>
                        </ion-menu-toggle>

                        <ion-item
                            lines="full"
                            button
                            class="ion-margin-top"
                            @click="doLogout"
                        >
                            <ion-icon :icon="logOutOutline" slot="start" />
                            <ion-label color="danger">Logout</ion-label>
                        </ion-item>
                    </ion-list>
                </ion-content>
            </ion-menu>

            <!-- Main content -->
            <ion-router-outlet id="main" />
        </ion-split-pane>

        <!-- Login page (no menu) -->
        <ion-router-outlet v-else id="main" />
    </ion-app>
</template>

<script setup lang="ts">
import {
    IonApp,
    IonSplitPane,
    IonMenu,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonMenuToggle,
    IonRouterOutlet,
    IonIcon,
} from "@ionic/vue";
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuth } from "@/components/useAuth";
import {
    speedometerOutline,
    receiptOutline,
    cubeOutline,
    pricetagOutline,
    peopleOutline,
    logOutOutline,
    printOutline,
} from "ionicons/icons";

const route = useRoute();
const router = useRouter();
const { user, logout } = useAuth();

const onLogin = computed(() => route.path === "/login");

const displayName = computed(
    () => user.value?.name || user.value?.email || "User",
);
const initials = computed(() => {
    const n = user.value?.name?.trim();
    if (n)
        return n
            .split(" ")
            .map((s) => s[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();
    const e = user.value?.email?.[0];
    return e ? e.toUpperCase() : "U";
});

async function doLogout() {
    await logout();
    router.replace("/login");
}
</script>

<style scoped>
.user-card {
    display: flex;
    gap: 12px;
    align-items: center;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    margin-bottom: 8px;
}
.user-card .avatar {
    width: 44px;
    height: 44px;
    border-radius: 999px;
    display: grid;
    place-items: center;
    background: linear-gradient(135deg, #ff3d81, #6c5ce7);
    font-weight: 800;
}
.user-card .meta .name {
    font-weight: 700;
}
.user-card .meta .email {
    font-size: 0.85rem;
    opacity: 0.7;
}
ion-item[router-link][aria-current="page"] {
    --background: rgba(255, 255, 255, 0.06);
}
</style>
