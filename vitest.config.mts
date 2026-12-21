import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  // lets Vitest understand JSX
  plugins: [react()],
  resolve: {
    // "@/lib/..." means the project folder, same as in tsconfig
    alias: { "@": path.resolve(import.meta.dirname, ".") },
  },
  test: {
    // unit and component tests; Playwright files in tests/ are run by Playwright
    include: ["lib/**/*.test.ts", "components/**/*.test.tsx"],
    // runs before each test file
    setupFiles: ["./vitest.setup.ts"],
  },
});
