import { defineConfig } from "wxt"

export default defineConfig({
  srcDir: "src",
  outDir: "dist",
  manifest: {
    name: "Omnibox Search for npm",
    short_name: "Search npm",
    version: "0.1.0",
    host_permissions: ["https://registry.npmjs.org/*"],
    omnibox: { keyword: "@npm" },
    browser_specific_settings: {
      gecko: { id: "{cade3487-f874-4509-8461-b2bbe288f318}", data_collection_permissions: {} },
    },
  },
})
