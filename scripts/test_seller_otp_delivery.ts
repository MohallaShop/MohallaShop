import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { webcrypto, createHash } from "node:crypto";
import ts from "typescript";

// Execute the real route with database and SMTP boundaries stubbed; never send email.
const source = fs.readFileSync("supabase/functions/api/index.ts", "utf8");
const route = source.slice(source.indexOf('    if (req.method === "POST" && (path === "/api/seller/otp/send"'), source.indexOf("    // 2. Seller OTP Verify"));
const js = ts.transpileModule(`(async () => { ${route} })()`, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText.replace('import("npm:nodemailer@10.0.9")', 'Promise.resolve({ default: mailer })');

async function dispatch({ env = { SMTP_USER: "sender@example.com", SMTP_PASS: "app-password" }, record = null, storeError = null, reject = false, accepted = true, input = { email: "seller@example.com" } } = {}) {
  const stored = [];
  const sent = [];
  const response = await vm.runInNewContext(js, {
    req: { method: "POST" }, path: "/seller/otp/send", body: async () => input,
    Deno: { env: { get: (key) => env[key] } },
    crypto: webcrypto, TextEncoder, Response, corsHeaders: {}, console: { error() {}, warn() {} },
    json: (data, status = 200) => ({ data, status }),
    supabase: { from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: record }) }) }),
      upsert: async (row) => { stored.push(row); return { error: storeError }; },
    }) },
    mailer: { createTransport: (options) => {
      assert.equal(options.port, 465);
      assert.equal(options.secure, true);
      return { sendMail: async (message) => {
        if (reject) throw new Error("SMTP unavailable");
        sent.push(message);
        return { accepted: accepted ? [message.to] : [] };
      } };
    } },
  });
  return { response, stored, sent };
}

const good = await dispatch();
assert.equal(good.response.status, 200);
assert.equal(good.response.data.success, true);
assert.equal(good.response.data.testOtp, undefined);
assert.equal(good.sent[0].to, "seller@example.com");
const otp = good.sent[0].text.match(/\b\d{6}\b/)[0];
assert.equal(good.stored[0].otp, createHash("sha256").update(otp).digest("hex"));
assert.equal(good.stored.length, 1);
for (const [options, status] of [
  [{ env: {} }, 503], [{ storeError: { message: "write failed" } }, 503],
  [{ reject: true }, 502], [{ accepted: false }, 502],
  [{ input: { email: "invalid@" } }, 400],
]) {
  const { response } = await dispatch(options);
  assert.equal(response.status, status);
  assert.equal(response.data.success, false);
  assert.equal(response.data.testOtp, undefined);
}
const cooldown = await dispatch({ record: { last_requested_at: new Date().toISOString() } });
assert.equal(cooldown.response.status, 429);
assert.equal(cooldown.sent.length, 0);

// Exercise frontend error handling so failed requests never report "OTP sent".
const clientSource = fs.readFileSync("seller/src/lib/sellerApi.ts", "utf8").replaceAll("import.meta.env", "({ PROD: false })");
const clientJs = ts.transpileModule(clientSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
for (const failure of [false, true]) {
  const exports = {};
  vm.runInNewContext(clientJs, {
    exports, require: () => ({ supabase: {} }), console: { warn() {} },
    fetch: async () => {
      if (failure) throw new Error("network unavailable");
      return { ok: false, status: 502, json: async () => ({ error: "Email dispatch failed" }) };
    },
  });
  assert.equal((await exports.sendSellerLoginOtp("seller@example.com")).success, false);
  await assert.rejects(() => exports.sendSellerRegistrationOtp("seller@example.com"));
}
console.log("Seller OTP delivery regression checks passed (SMTP, storage, cooldown, frontend failures).");
