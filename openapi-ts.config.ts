import { defineConfig } from "@hey-api/openapi-ts";

export default defineConfig({
  input: "features/shared/contracts/identity/openapi.json",
  output: { path: "features/shared/contracts/identity/generated" },
  plugins: ["@hey-api/typescript", "zod"],
});