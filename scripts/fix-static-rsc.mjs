import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve("out");

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith("__next.")) {
        flattenNextDir(dir, entry.name, full);
      } else {
        walk(full);
      }
    }
  }
}

function flattenNextDir(parentDir, prefix, currentDir) {
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    const full = path.join(currentDir, entry.name);
    const joined = `${prefix}.${entry.name}`;
    if (entry.isDirectory()) {
      flattenNextDir(parentDir, joined, full);
    } else if (entry.name.endsWith(".txt")) {
      const target = path.join(parentDir, joined);
      if (!fs.existsSync(target)) {
        fs.copyFileSync(full, target);
      }
    }
  }
}

walk(outDir);
console.log("[postbuild] Synced static RSC segment paths in ./out");
