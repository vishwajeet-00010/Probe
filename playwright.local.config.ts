import { defineConfig } from "@playwright/test";
import base from "./playwright.config";
export default defineConfig({
  ...base,
  timeout: 180000, // Next dev compiles each route on its first visit.
  use: { ...base.use, baseURL: "http://127.0.0.1:3000", trace: "off" },
});
