import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

test("role navigation uses the shared entry without rewriting module requests", async () => {
  const server = await createServer({
    logLevel: "silent",
    server: { host: "127.0.0.1", port: 0, open: false },
  });
  try {
    await server.listen();
    const address = server.httpServer!.address();
    assert.ok(address && typeof address === "object");
    const base = `http://127.0.0.1:${address.port}`;
    for (const route of ["/admin", "/admin/", "/admin/orders", "/seller/", "/rider/"]) {
      const response = await fetch(base + route, { headers: { Accept: "text/html" } });
      assert.equal(response.status, 200, route);
      const html = await response.text();
      assert.match(html, /src="\/main.tsx"/, route);
      assert.doesNotMatch(html, /src="\/src\/main.tsx"/, route);
    }
    const module = await fetch(base + "/admin/src/main.tsx");
    assert.equal(module.status, 200);
    assert.match(await module.text(), /AdminAuthProvider/);
  } finally {
    await server.close();
  }
});
