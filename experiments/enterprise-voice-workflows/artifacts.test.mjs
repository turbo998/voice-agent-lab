import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir, stat } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
const root = resolve("site", "workflows");
const ids = ["appointment", "visual", "continuation", "admission", "lifecycle", "coaching", "meeting", "callback", "policy", "payment", "migration", "parts", "evidence", "attribution", "brand"];
test("all architecture service icons are byte-identical to reviewed official SVG assets", async () => {
  const vendor = resolve("assets", "vendor", "azure-v25");
  const hashes = new Set();
  for (const name of (await readdir(vendor)).filter(x => x.endsWith(".svg"))) {
    hashes.add(createHash("sha256").update(await readFile(resolve(vendor, name))).digest("hex"));
  }
  for (const id of ids) {
    for (const suffix of ["", ".zh-CN"]) {
      const text = await readFile(resolve(root, `${id}-architecture${suffix}.svg`), "utf8");
      const images = [...text.matchAll(/href="data:image\/svg\+xml;base64,([^"]+)"/g)];
      assert.ok(images.length >= 4, `${id} must retain its official service artwork`);
      for (const [, base64] of images) {
        assert.ok(hashes.has(createHash("sha256").update(Buffer.from(base64, "base64")).digest("hex")), id);
      }
      assert.ok(!/(?:href|src)="https?:/i.test(text), `${id} diagram must be offline`);
    }
  }
});
test("new H5 local dependencies close and no external fonts or runtime scripts are loaded", async () => {
  for (const id of ["index", ...ids]) {
    const text = await readFile(resolve(root, `${id}.html`), "utf8");
    assert.ok(text.includes("Content-Security-Policy"), id);
    assert.ok(!/<script[^>]+src=|fonts\.googleapis\.com|<iframe/i.test(text), id);
    for (const match of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(?:https?:|data:|#)/.test(match[1])) continue;
      assert.ok((await stat(resolve(root, match[1]))).isFile(), `${id}: ${match[1]}`);
    }
  }
});
