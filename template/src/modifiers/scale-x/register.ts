import type { PluginAPI } from "@molcrafts/molvis-plugin";
import { SCALE_X_KIND, ScaleXModifier } from "./ScaleXModifier";

/** The pipeline panel draws the step's form from its schema. */
export function registerScaleX(api: PluginAPI): void {
  api.modifiers.register(SCALE_X_KIND, "Modification", () => new ScaleXModifier());
}
