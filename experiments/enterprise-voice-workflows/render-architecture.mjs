import { readFile, writeFile } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";
import { createHash } from "node:crypto";
const [specPath, outputPath, locale = "en"] = process.argv.slice(2);
if (!specPath || !outputPath) throw new Error("Usage: node render-architecture.mjs <spec.json> <output.svg>");
let spec = JSON.parse(await readFile(specPath, "utf8"));
if (!["en", "zh-CN"].includes(locale)) throw new Error("Supported diagram languages: en, zh-CN");
if (locale === "zh-CN") {
  const zh = spec.zh;
  if (!zh || zh.nodeLines.length !== spec.nodes.length || zh.edgeLabels.length !== spec.edges.length) {
    throw new Error("Complete Chinese diagram text is required");
  }
  spec = { ...spec, title: zh.title, description: zh.description, subtitle: zh.subtitle, notes: zh.notes,
    nodes: spec.nodes.map((node, i) => ({ ...node, lines: zh.nodeLines[i] })),
    edges: spec.edges.map((edge, i) => ({ ...edge, label: zh.edgeLabels[i] })) };
}
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const iconsRoot = resolve("assets", "vendor", "azure-v25");
const iconHashes = {};
const nodes = [];
for (const node of spec.nodes) {
  for (const field of ["x", "y", "width", "height"]) {
    if (!Number.isFinite(node[field]) || node[field] < 0) throw new TypeError(`Invalid node ${field}`);
  }
  let artwork = "";
  if (node.icon) {
    if (basename(node.icon) !== node.icon || !node.icon.endsWith(".svg")) throw new Error("Invalid icon path");
    const bytes = await readFile(resolve(iconsRoot, node.icon));
    iconHashes[node.icon] = createHash("sha256").update(bytes).digest("hex");
    artwork = `<image x="${node.x + 22}" y="${node.y + 24}" width="46" height="46"
preserveAspectRatio="xMidYMid meet" href="data:image/svg+xml;base64,${bytes.toString("base64")}"/>`;
  }
  const tx = node.x + (node.icon ? 88 : 24);
  nodes.push(`<g><rect x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}" rx="14"
fill="${node.plane === "business" ? "#fff7ed" : "#f8fafc"}" stroke="#64748b"/>${artwork}
${node.lines.map((line, i) => `<text x="${tx}" y="${node.y + 40 + i * 31}" font-size="${i ? 20 : 22}"
font-weight="${i ? 400 : 700}">${esc(line)}</text>`).join("")}</g>`);
}
const paths = spec.edges.map(edge => {
  if (!/^[MLHV0-9 .,-]+$/.test(edge.path)) throw new Error("Invalid edge path");
  return `<path d="${edge.path}" fill="none" stroke="#475569" stroke-width="2.5" marker-end="url(#arrow)"/>
<text x="${edge.x}" y="${edge.y}" font-size="18" fill="#334155">${esc(edge.label)}</text>`;
}).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xml:lang="${locale}" width="1440" height="960" viewBox="0 0 1440 960" role="img" aria-labelledby="title description">
<title id="title">${esc(spec.title)}</title><desc id="description">${esc(spec.description)}</desc>
<defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L0,6 L9,3 z" fill="#475569"/></marker></defs>
<rect width="1440" height="960" fill="#fff"/><g fill="#0f172a" font-family="Segoe UI,Microsoft YaHei,Arial,sans-serif">
<text x="40" y="58" font-size="32" font-weight="700">${esc(spec.title)}</text>
<text x="40" y="99" font-size="21" fill="#475569">${esc(spec.subtitle)}</text>
${paths}${nodes.join("")}
<rect x="40" y="738" width="1360" height="150" rx="14" fill="#0f172a"/>
${spec.notes.map((note, i) => `<text x="64" y="${777 + i * 32}" font-size="21" fill="#f8fafc">${esc(note)}</text>`).join("")}
<text x="40" y="929" font-size="17" fill="#475569">Official Microsoft Azure icons V25 · original artwork embedded unchanged · application boxes are not service icons</text>
</g></svg>`;
await writeFile(outputPath, svg);
console.log(JSON.stringify({ output: outputPath, icons: iconHashes, externalDependencies: 0 }));
