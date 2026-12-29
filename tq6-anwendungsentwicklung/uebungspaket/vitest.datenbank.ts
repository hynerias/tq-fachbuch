import { defineConfig } from "vitest/config";

// startet selbst einen Container mit PostgreSQL
export default defineConfig({ test: { include: ["kap32/*.int.test.ts"] } });
