import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "zw.co.xash.pos",
  appName: "Xash POS",
  webDir: "dist",
  plugins: {
    SunmiPrinter: { bindOnLoad: true },
  },
};

export default config;
