import type { PluginAPI } from "@molcrafts/molvis-plugin";

export function registerAtomCountAnalysis(api: PluginAPI): void {
  api.analysis.register({
    id: "atom-count",
    label: "Atom count",
    description: "Count atoms in the current frame",
    params: [],
    resultKind: "scalar",
    run: ({ app }) => {
      const frame = app.system?.frame;
      const count = frame?.has("atoms") ? frame.get("atoms").nRows : 0;
      return { data: { count } };
    },
  });
}
