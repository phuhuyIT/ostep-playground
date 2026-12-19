import { existsSync, readFileSync } from "node:fs";
import { workerSource } from "./tools/compiler.mjs";
export default {
  plugins: [
    {
      name: "local-c-labs",
      apply: "serve",
      transformIndexHtml(html) {
        return existsSync(".cache/tcc/compiler.wasm")
          ? html.replace(
              "</head>",
              '<meta name="local-c" content="enabled"></head>',
            )
          : html;
      },
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (!existsSync(".cache/tcc/compiler.wasm")) return next();
          if (req.url === "/local-compiler.mjs") {
            res.setHeader("Content-Type", "text/javascript");
            res.setHeader(
              "Content-Security-Policy",
              "default-src 'none'; script-src 'wasm-unsafe-eval'; connect-src 'none'",
            );
            res.end(workerSource());
          } else if (req.url === "/COPYING.txt") {
            res.setHeader("Content-Type", "text/plain");
            res.end(readFileSync(".cache/tcc/COPYING.txt"));
          } else next();
        });
      },
    },
  ],
};
