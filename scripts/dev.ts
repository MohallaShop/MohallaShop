import { spawn } from "node:child_process";
import path from "node:path";
import process from "node:process";

const rootDir = import.meta.dirname ? path.resolve(import.meta.dirname, "..") : process.cwd();

console.log("\x1b[36m%s\x1b[0m", "Starting MohallShop Development Environment...");

// 1. Start Backend API Server
const backend = spawn(process.execPath, [path.resolve(rootDir, "server/api.ts")], {
  cwd: rootDir,
  stdio: ["inherit", "pipe", "pipe"],
  env: { ...process.env },
});

backend.stdout.on("data", (data) => {
  const lines = data.toString().trimEnd().split("\n");
  for (const line of lines) {
    console.log(`\x1b[35m[backend]\x1b[0m ${line}`);
  }
});

backend.stderr.on("data", (data) => {
  const lines = data.toString().trimEnd().split("\n");
  for (const line of lines) {
    console.error(`\x1b[31m[backend error]\x1b[0m ${line}`);
  }
});

backend.on("error", (err) => {
  console.error(`\x1b[31m[backend process error]\x1b[0m ${err.message}`);
});

// 2. Start Vite Frontend Server directly using Node
const viteBin = path.resolve(rootDir, "node_modules/vite/bin/vite.js");
const vite = spawn(process.execPath, [viteBin], {
  cwd: rootDir,
  stdio: "inherit",
  env: { ...process.env },
});

vite.on("error", (err) => {
  console.error(`\x1b[31m[vite process error]\x1b[0m ${err.message}`);
});

// Clean termination handling
function cleanup(exitCode = 0) {
  console.log("\n\x1b[33m%s\x1b[0m", "Shutting down MohallShop development servers...");
  try {
    if (backend && !backend.killed) {
      if (process.platform === "win32") {
        spawn("taskkill", ["/pid", String(backend.pid), "/f", "/t"]);
      } else {
        backend.kill("SIGTERM");
      }
    }
  } catch { }
  try {
    if (vite && !vite.killed) {
      if (process.platform === "win32") {
        spawn("taskkill", ["/pid", String(vite.pid), "/f", "/t"]);
      } else {
        vite.kill("SIGTERM");
      }
    }
  } catch { }
  process.exit(exitCode);
}

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);

backend.on("exit", (code) => {
  if (code && code !== 0) {
    console.error(`\x1b[31mBackend server exited with code ${code}\x1b[0m`);
    cleanup(1);
  }
});

vite.on("exit", (code) => {
  cleanup();
});
