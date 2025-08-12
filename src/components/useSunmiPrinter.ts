import { ref, onUnmounted, computed } from "vue";
import { Capacitor, PluginListenerHandle } from "@capacitor/core";
import {
  SunmiPrinter,
  AlignmentModeEnum,
  ServiceStatusEnum,
  PrinterStatusEventEnum,
} from "@kduma-autoid/capacitor-sunmi-printer";

export function useSunmiPrinter() {
  const isNative = Capacitor.getPlatform() !== "web";

  const bound = ref(false);
  const serviceStatus = ref<ServiceStatusEnum | "Unknown">("Unknown"); // getServiceStatus()
  const eventStatus = ref<PrinterStatusEventEnum | "Unknown">("Unknown"); // onPrinterStatusUpdated

  const model = ref("");
  const serial = ref("");
  const version = ref("");

  let sub: PluginListenerHandle | null = null;

  async function bind() {
    if (!isNative) throw new Error("Printer available only on device");
    await SunmiPrinter.bindService();
    bound.value = true;
    const st = await SunmiPrinter.getServiceStatus();
    serviceStatus.value = st.status;
  }

  async function ensureBound() {
    if (!bound.value) {
      try {
        await bind();
      } catch {
        /* ignore if already bound via bindOnLoad */
      }
    }
  }

  async function unbind() {
    if (!isNative) return;
    try {
      await SunmiPrinter.unBindService();
    } finally {
      bound.value = false;
    }
  }

  async function probe() {
    if (!isNative) throw new Error("Device only");
    await ensureBound();

    const st = await SunmiPrinter.getServiceStatus();
    serviceStatus.value = st.status;

    try {
      model.value = (await SunmiPrinter.getPrinterModel()).model;
    } catch {
      model.value = "";
    }
    try {
      serial.value = (await SunmiPrinter.getPrinterSerialNo()).serial_number;
    } catch {
      serial.value = "";
    }
    try {
      version.value = (await SunmiPrinter.getPrinterVersion()).version;
    } catch {
      version.value = "";
    }
  }

  async function listen() {
    if (!isNative || sub) return;
    sub = await SunmiPrinter.addListener("onPrinterStatusUpdated", (e) => {
      eventStatus.value = e.status;
    });
  }

  onUnmounted(async () => {
    if (sub) {
      await sub.remove();
      sub = null;
    }
  });

  async function printLines(lines: string[]) {
    if (!isNative) throw new Error("Device only");
    await ensureBound();

    await SunmiPrinter.enterPrinterBuffer({ clean: true });
    await SunmiPrinter.printerInit();
    await SunmiPrinter.setAlignment({ alignment: AlignmentModeEnum.LEFT });

    for (const l of lines) {
      await SunmiPrinter.printText({ text: l.endsWith("\n") ? l : l + "\n" });
    }

    await SunmiPrinter.lineWrap({ lines: 3 });
    await SunmiPrinter.exitPrinterBuffer({ commit: true });

    // Refresh info after printing (helps populate fields if probe wasn’t run)
    try {
      await probe();
    } catch {
      //
    }
  }

  const displayStatus = computed(() =>
    eventStatus.value !== "Unknown" ? eventStatus.value : serviceStatus.value,
  );

  return {
    isNative,
    bound,
    serviceStatus,
    eventStatus,
    displayStatus,
    model,
    serial,
    version,
    bind,
    ensureBound,
    unbind,
    probe,
    listen,
    printLines,
  };
}
