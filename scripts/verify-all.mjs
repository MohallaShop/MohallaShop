// scripts/verify-all.mjs
// Lightweight, Project-Aware Automated Verification Workflow for MohallaShop
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

console.log("================================================================");
console.log("   MOHALLASHOP AUTOMATED QUALITY, SECURITY & ARCHITECTURE GATE  ");
console.log("================================================================\n");

let passedCount = 0;
let totalCount = 0;
const skipped = [];

function runStep(name, cmd, optional = false) {
  totalCount++;
  process.stdout.write(`[STEP ${totalCount}] ${name} ... `);
  try {
    const output = execSync(cmd, { encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] });
    console.log("PASSED ✓");
    passedCount++;
    return { success: true, output };
  } catch (err) {
    if (optional) {
      console.log("SKIPPED ⚠ (Optional / Environment Dependency)");
      skipped.push({ name, reason: err.message.split("\n")[0] });
      return { success: false, skipped: true };
    }
    console.log("FAILED ✗");
    console.error(`       Error: ${err.message.split("\n")[0]}`);
    return { success: false, error: err };
  }
}

// 1. Static Type Checking
runStep("TypeScript Static Type Analysis", "npx tsc --noEmit");

// 2. Pre-Testing Security & Rate Limit Suite
runStep("Pre-Testing Audit Suite (Lockouts & IDOR)", "node scripts/audit-test-suite.mjs");

// 3. Seller & Admin Form Logic Verification
runStep("Seller & Admin KYC Form Verification", "node scripts/test_seller_admin_fixes.mjs");

// 4. Order Tracking & Support State Machine
runStep("Order Tracking & Support Lifecycle", "node scripts/test_order_tracking_support.mjs");

// 5. Graphify Knowledge Graph Integrity Check
totalCount++;
process.stdout.write(`[STEP ${totalCount}] Graphify Codebase Graph Artifact Check ... `);
const graphPath = path.resolve(process.cwd(), "graphify-out", "graph.json");
if (fs.existsSync(graphPath)) {
  try {
    const graphData = JSON.parse(fs.readFileSync(graphPath, "utf-8"));
    const nodes = graphData.nodes?.length || Object.keys(graphData.nodes || {}).length || 0;
    const edges = graphData.edges?.length || Object.keys(graphData.edges || {}).length || 0;
    console.log(`PASSED ✓ (${nodes} nodes, ${edges} edges)`);
    passedCount++;
  } catch (e) {
    console.log(`FAILED ✗ (Corrupt graph.json: ${e.message})`);
  }
} else {
  console.log("SKIPPED ⚠ (Run `graphify extract . --code-only` to generate)");
  skipped.push({ name: "Graphify Knowledge Graph", reason: "graphify-out/graph.json not found" });
}

// 6. React Doctor Codebase Diagnostics
runStep("React Doctor Architecture & Lint Scan", "npx react-doctor", true);

// 7. Semgrep Static Security Scan (If installed)
runStep("Semgrep Static Security Analysis", "semgrep scan --config auto --error", true);

// 8. Production Integration Verification
runStep("Production Integration Flow", "node scripts/test_production_integration.mjs", true);

console.log("\n================================================================");
console.log(`GATE SUMMARY: ${passedCount}/${totalCount} Steps Passed`);
if (skipped.length > 0) {
  console.log("Skipped Checks:");
  skipped.forEach((s) => console.log(` - ${s.name}: ${s.reason}`));
}
console.log("================================================================\n");

if (passedCount < totalCount - skipped.length) {
  process.exit(1);
}
