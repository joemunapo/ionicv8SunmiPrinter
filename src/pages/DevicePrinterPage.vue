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
                <ion-title>Device & Printer</ion-title>
            </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding" fullscreen>
            <!-- Connection -->
            <ion-card>
                <ion-card-header
                    ><ion-card-title
                        >Connection</ion-card-title
                    ></ion-card-header
                >
                <ion-card-content>
                    <div class="row">
                        <ion-icon
                            :icon="wifiOutline"
                            :color="net.connected ? 'success' : 'danger'"
                        />
                        <div class="col">
                            <div class="label">Internet</div>
                            <div class="sub">
                                {{
                                    net.connected
                                        ? "Online (" +
                                          (net.connectionType || "unknown") +
                                          ")"
                                        : "Offline"
                                }}
                            </div>
                        </div>
                        <ion-button
                            size="small"
                            fill="outline"
                            @click="checkConnection"
                            >Recheck</ion-button
                        >
                    </div>
                </ion-card-content>
            </ion-card>

            <!-- App & Device -->
            <ion-card>
                <ion-card-header
                    ><ion-card-title
                        >App & Device</ion-card-title
                    ></ion-card-header
                >
                <ion-card-content>
                    <div class="kv">
                        <span>App</span
                        ><span
                            >{{ app.name }} v{{ app.version }} ({{
                                app.build
                            }})</span
                        >
                    </div>
                    <div class="kv">
                        <span>Package</span><span>{{ app.id }}</span>
                    </div>
                    <div class="kv">
                        <span>Device</span
                        ><span>{{ dev.manufacturer }} {{ dev.model }}</span>
                    </div>
                    <div class="kv">
                        <span>OS</span
                        ><span>{{ dev.platform }} {{ dev.osVersion }}</span>
                    </div>
                </ion-card-content>
            </ion-card>

            <!-- Sunmi Printer -->
            <ion-card>
                <ion-card-header
                    ><ion-card-title
                        >Sunmi Printer</ion-card-title
                    ></ion-card-header
                >
                <ion-card-content>
                    <div class="kv">
                        <span>Status</span><span>{{ displayStatus }}</span>
                    </div>
                    <div class="kv">
                        <span>Model</span><span>{{ model || "-" }}</span>
                    </div>
                    <div class="kv">
                        <span>Serial</span><span>{{ serial || "-" }}</span>
                    </div>
                    <div class="kv">
                        <span>Firmware</span><span>{{ version || "-" }}</span>
                    </div>

                    <div class="btns">
                        <ion-button
                            fill="outline"
                            :disabled="!isNative || binding"
                            @click="doBind"
                        >
                            <ion-spinner
                                v-if="binding"
                                name="lines-small"
                                class="ion-margin-end"
                            />
                            Bind
                        </ion-button>
                        <ion-button
                            fill="outline"
                            :disabled="!isNative"
                            @click="doProbe"
                        >
                            Probe
                        </ion-button>
                        <ion-button
                            :disabled="!isNative || printing"
                            @click="testPrint"
                        >
                            <ion-spinner
                                v-if="printing"
                                name="lines-small"
                                class="ion-margin-end"
                            />
                            Test Print
                        </ion-button>
                    </div>

                    <div v-if="!isNative" class="warn">
                        Run on a Sunmi Android device to use the printer.
                    </div>
                </ion-card-content>
            </ion-card>

            <ion-toast
                :is-open="!!toast"
                :message="toast"
                duration="2000"
                color="success"
                @didDismiss="toast = ''"
            />
            <ion-toast
                :is-open="!!err"
                :message="err"
                duration="2600"
                color="danger"
                @didDismiss="err = ''"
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
    IonButtons,
    IonBackButton,
    IonMenuButton,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonToast,
    IonSpinner,
    IonIcon,
} from "@ionic/vue";
import { ref, onMounted } from "vue";
import { useIonRouter, onIonViewWillEnter } from "@ionic/vue";
import { wifiOutline } from "ionicons/icons";
import { Network } from "@capacitor/network";
import { App } from "@capacitor/app";
import { Device } from "@capacitor/device";
import { useSunmiPrinter } from "@/components/useSunmiPrinter";

const ionRouter = useIonRouter();
const canGoBack = ref(false);
const updateBack = () => (canGoBack.value = ionRouter.canGoBack());
onMounted(updateBack);
onIonViewWillEnter(updateBack);

const net = ref<{ connected: boolean; connectionType?: string }>({
    connected: false,
    connectionType: "unknown",
});
const app = ref<{ name: string; version: string; build: string; id: string }>({
    name: "",
    version: "",
    build: "",
    id: "",
});
const dev = ref<{
    manufacturer: string;
    model: string;
    platform: string;
    osVersion: string;
}>({ manufacturer: "", model: "", platform: "", osVersion: "" });

const {
    isNative,
    displayStatus,
    model,
    serial,
    version,
    bind,
    probe,
    listen,
    printLines,
} = useSunmiPrinter();

const toast = ref("");
const err = ref("");
const printing = ref(false);
const binding = ref(false);

async function loadBasics() {
    const ns = await Network.getStatus();
    net.value = ns;
    const ai = await App.getInfo();
    app.value = {
        name: ai.name,
        version: ai.version ?? "",
        build: ai.build ?? "",
        id: ai.id,
    };
    const di = await Device.getInfo();
    dev.value = {
        manufacturer: di.manufacturer ?? "",
        model: di.model ?? "",
        platform: di.platform,
        osVersion: di.osVersion ?? "",
    };
}

async function doBind() {
    try {
        binding.value = true;
        await bind();
        await listen();
        await doProbe();
        toast.value = "Service bound";
    } catch (e: any) {
        err.value = e?.message || "Bind failed";
    } finally {
        binding.value = false;
    }
}

async function doProbe() {
    try {
        await probe();
        toast.value = "Printer probed";
    } catch (e: any) {
        err.value = e?.message || "Probe failed";
    }
}

async function checkConnection() {
    const ns = await Network.getStatus();
    net.value = ns;
    toast.value = ns.connected ? "Online" : "Offline";
}

async function testPrint() {
    try {
        printing.value = true;
        const now = new Date();
        await printLines([
            "Xash POS — Test Print",
            "-----------------------------",
            `App: ${app.value.name} v${app.value.version} (${app.value.build})`,
            `Package: ${app.value.id}`,
            `Device: ${dev.value.manufacturer} ${dev.value.model}`,
            `OS: ${dev.value.platform} ${dev.value.osVersion}`,
            `Printer: ${model.value || "-"} / ${serial.value || "-"} / ${version.value || "-"}`,
            `Network: ${net.value.connected ? "Online (" + (net.value.connectionType || "unknown") + ")" : "Offline"}`,
            `When: ${now.toLocaleString()}`,
            "\n",
        ]);
        toast.value = "Printed test receipt";
        // Refresh info in case print woke/bound the service
        try {
            await doProbe();
        } catch {
            //
        }
    } catch (e: any) {
        err.value = e?.message || "Print failed";
    } finally {
        printing.value = false;
    }
}

onMounted(async () => {
    await loadBasics();
    await listen(); // attach status listener (noop on web)
    try {
        await doProbe();
    } catch {
        //
    }
});

// keep connection in sync
Network.addListener("networkStatusChange", (status) => (net.value = status));
</script>

<style scoped>
.row {
    display: flex;
    align-items: center;
    gap: 12px;
}
.col {
    flex: 1;
}
.label {
    font-weight: 700;
}
.sub {
    opacity: 0.8;
}
.kv {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 6px 0;
}
.btns {
    display: flex;
    gap: 10px;
    margin-top: 10px;
    flex-wrap: wrap;
}
.warn {
    margin-top: 8px;
    opacity: 0.8;
}
</style>
