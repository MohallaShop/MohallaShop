import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../../", import.meta.url)));
const { server } = await import("../../server/api.mjs");
server.listen(Number(process.env.API_PORT || 8787), "127.0.0.1", () => console.log("MohallaShop API listening"));
