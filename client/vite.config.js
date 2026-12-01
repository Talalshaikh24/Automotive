
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],

  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "three-core",
              test: /node_modules\/three\//,
              priority: 20,
            },
            {
              name: "react-three",
              test: /node_modules\/(@react-three\/fiber|@react-three\/drei)\//,
              priority: 10,
            },
          ],
        },
      },
    },
  },
});
