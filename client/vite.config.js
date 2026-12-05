import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const apiTarget = env.VITE_API_PROXY_TARGET || "http://127.0.0.1:4000";

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        "/api": {
          target: apiTarget,
          configure(proxy) {
            proxy.on("error", (_error, _request, response) => {
              if (!response || response.destroyed || response.headersSent) return;
              response.writeHead(503, {
                "Cache-Control": "no-store",
                "Content-Type": "application/json; charset=utf-8",
              });
              response.end(
                JSON.stringify({
                  message: "The API is starting or unavailable. Please try again shortly.",
                }),
              );
            });
          },
        },
      },
    },
  };
});
