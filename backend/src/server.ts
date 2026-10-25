// backend/src/server.ts
// HTTP Server bootstrap for central backend

import http from "node:http";
import { createAppHandler } from "./app";
import { CONFIG } from "./config/env";

const appHandler = createAppHandler();
const server = http.createServer(appHandler);

server.listen(CONFIG.PORT, () => {
  console.log(`[MohallaShop Backend] Central REST API running on port ${CONFIG.PORT} (v1 mounted)`);
});

export default server;
