import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const source = path.join(root, "contigo-entry-animations-v3.html");
const output = path.join(root, "dist/server/index.js");
const html = fs.readFileSync(source, "utf8");

const worker = `const HTML = ${JSON.stringify(html)};

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/index.html" || url.pathname === "/contigo-entry-animations-v3.html") {
      return new Response(HTML, {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
          "referrer-policy": "strict-origin-when-cross-origin",
        },
      });
    }
    return new Response("Not found", { status: 404 });
  },
};
`;

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, worker);
console.log(`Built ${path.relative(root, output)}`);
