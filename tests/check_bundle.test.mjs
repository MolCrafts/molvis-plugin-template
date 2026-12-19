import assert from "node:assert/strict";
import { test } from "node:test";
import { unresolvableImports } from "../lib/check-bundle.mjs";

test("a bundle that reads host modules from the host global imports nothing", () => {
  const source =
    'var e=globalThis.__MOLVIS_PLUGIN_HOST_MODULES__["react/jsx-runtime"];' +
    'class P{activate(){return e.jsx("div",{})}}export{P as default};';
  assert.deepEqual(unresolvableImports(source), []);
});

test("bare and relative imports are reported, minified or not", () => {
  const source = [
    'import{jsx as e}from"react/jsx-runtime";',
    'import * as R from "react";',
    'export*from"./chunk.js";',
    'import"@fluentui/react-components";',
    'const w=import("../worker.js");',
  ].join("");
  assert.deepEqual(unresolvableImports(source), [
    "../worker.js",
    "./chunk.js",
    "@fluentui/react-components",
    "react",
    "react/jsx-runtime",
  ]);
});

test("absolute URLs resolve from a blob and are allowed", () => {
  const source = 'import("https://cdn.jsdelivr.net/pyodide/v314.0.6/full/pyodide.mjs");';
  assert.deepEqual(unresolvableImports(source), []);
});

test("import and export inside string literals are not imports", () => {
  const source = 'const a="import x from \\"react\\"",b=\'export*from"./c.js"\';export{a,b};';
  assert.deepEqual(unresolvableImports(source), []);
});
