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
            <!-- Quick Info -->
            <ion-card>
                <ion-card-header>
                    <ion-card-title>Quick Info</ion-card-title>
                </ion-card-header>
                <ion-card-content>
                    <div class="kv">
                        <span>Device SN</span>
                        <span class="sn-wrap">
                            <ion-badge color="medium">{{
                                deviceSN || "-"
                            }}</ion-badge>
                            <ion-button
                                size="small"
                                fill="clear"
                                @click="copyDeviceSN"
                                :disabled="!deviceSN"
                                class="copy-btn"
                            >
                                Copy
                            </ion-button>
                        </span>
                    </div>
                </ion-card-content>
            </ion-card>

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
                        <span>Printer Serial</span
                        ><span>{{ serial || "-" }}</span>
                    </div>
                    <div class="kv">
                        <span>Firmware</span><span>{{ version || "-" }}</span>
                    </div>

                    <div class="btns">
                        <ion-button
                            fill="outline"
                            :disabled="!isAndroid"
                            @click="refreshInfo"
                            >Refresh Info</ion-button
                        >
                        <ion-button
                            :disabled="!isAndroid || printing"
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

                    <div v-if="!isAndroid" class="warn">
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
    IonBadge,
    useIonRouter,
    onIonViewWillEnter,
} from "@ionic/vue";
import { ref, onMounted } from "vue";
import { wifiOutline } from "ionicons/icons";
import { Network } from "@capacitor/network";
import { App } from "@capacitor/app";
import { Device } from "@capacitor/device";
import { Capacitor } from "@capacitor/core";

// Capacitor 7 plugin
import { SunmiPrinter, AlignmentModeEnum } from "capacitor-sunmi-printer-v7";

const PR: any = SunmiPrinter; // allow optional vendor methods without ts-ignore

const ionRouter = useIonRouter();
const canGoBack = ref(false);
const updateBack = () => (canGoBack.value = ionRouter.canGoBack());
onMounted(updateBack);
onIonViewWillEnter(updateBack);

const isAndroid = Capacitor.getPlatform() === "android";

// Connection/App/Device state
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
}>({
    manufacturer: "",
    model: "",
    platform: "",
    osVersion: "",
});

// Device serial (ADB-style, best-effort)
const deviceSN = ref<string>("");

// Printer info (display only)
const displayStatus = ref<string>("Unknown");
const model = ref<string>("");
const serial = ref<string>("");
const version = ref<string>("");

const toast = ref("");
const err = ref("");
const printing = ref(false);

// Load basics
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

// Try to read device serial from vendor methods, then fallback to Android ID
async function refreshDeviceSN() {
    deviceSN.value = "";

    // 1) Some Sunmi builds expose device SN via plugin
    try {
        const info = await (PR.deviceInfo?.() ?? Promise.resolve(null));
        if (info?.serial_number) deviceSN.value = String(info.serial_number);
    } catch {
        /* noop */
    }

    if (!deviceSN.value) {
        try {
            const res = await (PR.getDeviceSN?.() ??
                PR.getSunmiDeviceSN?.() ??
                Promise.resolve(null));
            const sn =
                res && (res.serial_number || res.sn)
                    ? res.serial_number || res.sn
                    : "";
            deviceSN.value = String(sn || "");
        } catch {
            /* noop */
        }
    }

    // 2) Fallback: Android ID (not the same as ADB SN, but at least stable)
    if (!deviceSN.value) {
        try {
            const id = await Device.getId();
            deviceSN.value = id?.identifier || "";
        } catch {
            /* noop */
        }
    }
}

// Refresh printer info (optional; not needed for printing)
async function refreshInfo() {
    if (!isAndroid) return;

    try {
        const res = await (PR.getServiceStatus?.() ?? Promise.resolve(null));
        displayStatus.value = String(res?.status ?? "unknown");
    } catch {
        /* noop */
    }

    try {
        const [m, s, v] = await Promise.all([
            PR.getPrinterModel?.() ?? Promise.resolve({ model: "" }),
            PR.getPrinterSerialNo?.() ?? Promise.resolve({ serial_number: "" }),
            PR.getPrinterVersion?.() ?? Promise.resolve({ version: "" }),
        ]);
        model.value = (m as any).model || "";
        serial.value = (s as any).serial_number || "";
        version.value = (v as any).version || "";
    } catch {
        /* noop */
    }

    await refreshDeviceSN();
    toast.value = "Info refreshed";
}

// Copy device SN quick action
async function copyDeviceSN() {
    try {
        if (!deviceSN.value) return;
        await navigator.clipboard.writeText(deviceSN.value);
        toast.value = "Device SN copied";
    } catch {
        /* noop */
    }
}

// Simple print: foreach lines, then lineWrap
function testPrint() {
    if (!isAndroid) {
        err.value = "Run on a Sunmi Android device";
        return;
    }

    try {
        printing.value = true;

        const now = new Date().toLocaleString();
        const netStr = net.value.connected
            ? `Online (${net.value.connectionType || "unknown"})`
            : "Offline";

        const lines: string[] = [
            "Device & Printer",
            "------------------------------",
            `Device SN: ${deviceSN.value || "-"}`,
            `Internet: ${netStr}`,
            `App: ${app.value.name} v${app.value.version} (${app.value.build})`,
            `Package: ${app.value.id}`,
            `Device: ${(dev.value.manufacturer || "-") + " " + (dev.value.model || "-")}`.trim(),
            `OS: ${(dev.value.platform || "-") + " " + (dev.value.osVersion || "-")}`.trim(),
            `Printer: ${model.value || "-"} / ${serial.value || "-"} / ${version.value || "-"}`,
            `Status: ${displayStatus.value || "-"}`,
            `When: ${now}`,
            "",
        ];

        PR.enterPrinterBuffer?.();
        PR.setAlignment?.({ alignment: AlignmentModeEnum.LEFT });
        PR.setBold?.({ enable: true });

        lines.forEach((line) => {
            PR.printText?.({ text: `${line}\n` });
        });

        PR.lineWrap?.({ lines: 3 });
        PR.exitPrinterBuffer?.();

        toast.value = "Printed device & printer info";
    } catch (e: any) {
        err.value = e?.message || "Print failed";
    } finally {
        printing.value = false;
    }
}

async function checkConnection() {
    const ns = await Network.getStatus();
    net.value = ns;
    toast.value = ns.connected ? "Online" : "Offline";
}

onMounted(async () => {
    await loadBasics();
    try {
        await refreshInfo();
    } catch {
        /* noop */
    }
    Network.addListener(
        "networkStatusChange",
        (status) => (net.value = status),
    );
});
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
.sn-wrap {
    display: inline-flex;
    align-items: center;
    gap: 8px;
}
.copy-btn {
    height: 28px;
    --padding-start: 6px;
    --padding-end: 6px;
}
</style>
