import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { promisify } from "node:util";
import test from "node:test";
const run = promisify(execFile);
const renderer = resolve("experiments", "voice-application-selection", "render.mjs");
async function withTemporaryFiles(action) {
  const parent = resolve(".private");
  await mkdir(parent, { recursive: true });
  const dir = await mkdtemp(resolve(parent, "selection-card-test-"));
  try { await action(dir); } finally { await rm(dir, { recursive: true }); }
}
test("LF and CRLF archives produce identical report seals and cards", async () => {
  await withTemporaryFiles(async dir => {
    const json = (await readFile(resolve("experiments", "voice-application-selection", "device.report.json"), "utf8"))
      .replaceAll("\r\n", "\n");
    const lf = resolve(dir, "lf.json"), crlf = resolve(dir, "crlf.json");
    const first = resolve(dir, "lf.html"), second = resolve(dir, "crlf.html");
    await writeFile(lf, json);
    await writeFile(crlf, json.replaceAll("\n", "\r\n"));
    await run(process.execPath, [renderer, lf, first]);
    await run(process.execPath, [renderer, crlf, second]);
    assert.equal(await readFile(first, "utf8"), await readFile(second, "utf8"));
  });
});
test("missing timing stays unmeasured rather than rendering a fabricated zero bar", async () => {
  await withTemporaryFiles(async dir => {
    const report = JSON.parse(await readFile(resolve("experiments", "voice-application-selection", "device.report.json")));
    report.cards[5].rows[0].primaryMs = null;
    const input = resolve(dir, "missing.json");
    await writeFile(input, JSON.stringify(report));
    await assert.rejects(run(process.execPath, [renderer, input, resolve(dir, "missing.html")]),
      error => error.code === 1);
  });
});
test("an explicitly unmeasured latency card renders pending evidence without bars", async () => {
  await withTemporaryFiles(async dir => {
    const report = JSON.parse(await readFile(resolve("experiments", "voice-application-selection", "device.report.json")));
    report.cards[5] = { ...report.cards[5], unmeasured: true,
      headers: ["PATH", "LATENCY"], rows: [["customer path", "not measured"]] };
    const input = resolve(dir, "pending.json"), output = resolve(dir, "pending.html");
    await writeFile(input, JSON.stringify(report));
    await run(process.execPath, [renderer, input, output]);
    const html = await readFile(output, "utf8");
    assert.ok(html.includes("customer path</td><td>not measured"));
    assert.ok(!html.includes('<div class="barrow">'));
  });

  test("long synthetic waits use readable seconds without changing their bar coordinates", async () => {
    await withTemporaryFiles(async dir => {
      const report = JSON.parse(await readFile(resolve("experiments", "voice-application-selection", "device.report.json")));
      report.cards[5].rows = [{ label: "queue model only", primaryMs: 2701230, baselineMs: 357 }];
      const input = resolve(dir, "long-wait.json"), output = resolve(dir, "long-wait.html");
      await writeFile(input, JSON.stringify(report));
      await run(process.execPath, [renderer, input, output]);
      const html = await readFile(output, "utf8");
      assert.ok(html.includes("<b>2,701.23 s</b>"));
      assert.ok(html.includes("<b>357 ms</b>"));
      assert.ok(html.includes('style="width:100%"'));
    });
  });
});
