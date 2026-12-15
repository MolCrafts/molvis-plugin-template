#!/usr/bin/env node
/**
 * Checks a built plugin entry the way MolVis loads it: the host imports the
 * fetched file from a blob URL, so a bare specifier (`import "react"`) has
 * nothing to resolve against, and a relative chunk import has no base. Host
 * modules must be read from the host global through `pluginExternals`.
 *
 *   node --experimental-vm-modules lib/check-bundle.mjs <plugin dir>
 *
 * reads <dir>/dist/plugin.js. Static imports come from parsing the module
 * (`vm.SourceTextModule`, hence the flag), so the words "import" and
 * "export" inside string literals of a minified bundle are not mistaken
 * for imports.
 */
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

/** `import("literal")`; the parser does not list dynamic imports. */
const DYNAMIC = /\bimport\(\s*["']([^"']+)["']\s*\)/g;

/** An absolute URL resolves from a blob; anything else does not. */
const resolvesFromBlob = (specifier) => /^(?:https?:|data:|blob:)/.test(specifier);

/** Every module specifier the source imports that the host cannot resolve. */
export function unresolvableImports(source) {
  if (typeof vm.SourceTextModule !== "function") {
    throw new Error("check-bundle needs node --experimental-vm-modules");
  }
  const module = new vm.SourceTextModule(source);
  const found = new Set(module.moduleRequests.map((request) => request.specifier));
  for (const match of source.matchAll(DYNAMIC)) found.add(match[1]);
  return [...found].filter((specifier) => !resolvesFromBlob(specifier)).sort();
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  if (!dir) {
    console.error("usage: check-bundle.mjs <plugin dir>");
    process.exit(2);
  }
  const entry = join(dir, "dist", "plugin.js");
  const bad = unresolvableImports(readFileSync(entry, "utf8"));
  if (bad.length > 0) {
    console.error(
      `${entry} imports ${bad.map((s) => JSON.stringify(s)).join(", ")}; ` +
        "MolVis imports a plugin from a blob URL, where these cannot resolve. " +
        "Build with pluginExternals and chunkSplit 'all-in-one'.",
    );
    process.exit(1);
  }
  console.log(`${entry}: one module, host modules read from the host global.`);
}
