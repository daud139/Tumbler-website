const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const excluded = new Set([".git", ".vercel", "dist", "node_modules", "scripts"]);

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const entry of fs.readdirSync(root)) {
  if (excluded.has(entry) || entry.startsWith(".env")) continue;
  const source = path.join(root, entry);
  const destination = path.join(dist, entry);
  fs.cpSync(source, destination, { recursive: true });
}

const supabaseUrl = process.env.SUPABASE_URL || "https://bqatnnhemorjfyavbnor.supabase.co";
const publishableKey =
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_BsQRJAytLnWcR4IV-iZm7A_XPK2x_uO";

fs.writeFileSync(
  path.join(dist, "supabase-config.js"),
  `window.SUPABASE_CONFIG = ${JSON.stringify({
    url: supabaseUrl,
    publishableKey
  }, null, 2)};\n`
);

console.log(`Built static site in ${dist}`);
