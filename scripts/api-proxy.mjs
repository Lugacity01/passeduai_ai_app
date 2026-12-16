// Development-only API proxy.
//
// Some networks block *.vercel.app, so a phone on them can't reach the
// backend even though the laptop running Expo can. This forwards every
// request it gets to the real backend, so the app only ever talks to the
// laptop (the same machine it already loads its code from).
//
//   node scripts/api-proxy.mjs
//
// Env: API_TARGET (backend URL), PROXY_PORT (default 8787),
// API_IP (optional: connect to this IP instead of resolving the host).

import http from "node:http";
import https from "node:https";

const target = new URL(
  process.env.API_TARGET ?? "https://ai-cbt-p-owered-backend.vercel.app",
);
const port = Number(process.env.PROXY_PORT ?? 8787);
const pinnedIp = process.env.API_IP;

const lookup = pinnedIp
  ? (_host, options, callback) =>
      options?.all
        ? callback(null, [{ address: pinnedIp, family: 4 }])
        : callback(null, pinnedIp, 4)
  : undefined;

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
  "access-control-allow-headers": "authorization,content-type,accept",
};

http
  .createServer((req, res) => {
    // The web build preflights cross-origin requests.
    if (req.method === "OPTIONS") {
      res.writeHead(204, CORS);
      res.end();
      return;
    }

    const headers = { ...req.headers, host: target.host };
    delete headers.origin;
    delete headers.referer;

    const upstream = https.request(
      {
        hostname: target.hostname,
        servername: target.hostname,
        port: target.port || 443,
        path: req.url,
        method: req.method,
        headers,
        lookup,
        timeout: 30_000,
      },
      (response) => {
        res.writeHead(response.statusCode ?? 502, {
          ...response.headers,
          ...CORS,
        });
        response.pipe(res);
      },
    );

    upstream.on("timeout", () => upstream.destroy(new Error("ETIMEDOUT")));
    upstream.on("error", (error) => {
      console.error(`✗ ${req.method} ${req.url}: ${error.message}`);
      if (res.headersSent) return res.destroy();
      res.writeHead(502, { "content-type": "application/json", ...CORS });
      res.end(
        JSON.stringify({
          message: `The dev proxy couldn't reach the backend (${error.message}).`,
        }),
      );
    });

    res.on("finish", () =>
      console.log(`${res.statusCode} ${req.method} ${req.url}`),
    );
    req.pipe(upstream);
  })
  .listen(port, "0.0.0.0", () => {
    console.log(
      `API proxy on port ${port} → ${target.origin}${pinnedIp ? ` (via ${pinnedIp})` : ""}`,
    );
  });
