<template>
    <ion-app>
        <ion-split-pane v-if="!onLogin" content-id="main">
            <!-- Side Menu -->
            <ion-menu content-id="main" type="overlay">
                <!-- Non-translucent header so it sits below the status bar safely -->
                <ion-header>
                    <ion-toolbar class="pink-toolbar">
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

        <!-- Double-back to exit toast -->
        <ion-toast
            :is-open="backToastOpen"
            :message="backToastMsg"
            duration="1200"
            position="bottom"
            @didDismiss="backToastOpen = false"
        />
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
    IonToast,
    useIonRouter,
} from "@ionic/vue";
import { computed, onMounted, ref } from "vue";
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
import { StatusBar, Style } from "@capacitor/status-bar";
import { App as CapApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";

const route = useRoute();
const router = useRouter();
const ion = useIonRouter();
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

/** Double-back to exit (on Dashboard). */
const backToastOpen = ref(false);
const backToastMsg = ref("Press back again to exit");
let lastBack = 0;

onMounted(async () => {
    // Status bar: safe + pink
    if (Capacitor.getPlatform() !== "web") {
        try {
            await StatusBar.setOverlaysWebView({ overlay: false }); // keep content below status bar
            await StatusBar.setBackgroundColor({ color: "#ff3d81" }); // pink
            await StatusBar.setStyle({ style: Style.Light }); // light text/icons on pink
        } catch {
            /* noop */
        }
    }

    // Android hardware back handling
    CapApp.addListener("backButton", () => {
        const current = router.currentRoute.value;
        const isRootPage = !!current.meta?.root;

        // If we can go back and we're not on a root page, pop (e.g., /items/create -> /items)
        if (ion.canGoBack() && !isRootPage) {
            ion.back();
            return;
        }

        // If not on dashboard (and not on login), go to dashboard
        if (current.path !== "/dashboard" && current.path !== "/login") {
            router.replace("/dashboard");
            return;
        }

        // On dashboard/login: double-back to exit
        const now = Date.now();
        if (now - lastBack < 1500) {
            CapApp.exitApp();
            return;
        }
        lastBack = now;
        backToastOpen.value = true;
    });
});
</script>

<style scoped>
/* Pink toolbar (used on the menu header) */
.pink-toolbar {
    --background: #ff3d81;
    --color: #ffffff;
}

/* Side menu user card styling */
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
    color: #fff;
}
.user-card .meta .name {
    font-weight: 700;
}
.user-card .meta .email {
    font-size: 0.85rem;
    opacity: 0.7;
}

/* Highlight active menu item */
ion-item[router-link][aria-current="page"] {
    --background: rgba(255, 255, 255, 0.06);
}
</style>
