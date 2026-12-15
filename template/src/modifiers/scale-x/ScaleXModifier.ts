/**
 * Example pipeline modifier: scales every atom's x coordinate.
 *
 * `SCALE_X_KIND` is the local registry id; the host stores it as
 * `plugin.<pluginId>.scale-x`, which project files and
 * `pipeline.add_modifier` use. The `schema` is the step's one parameter
 * contract: project save and load, RPC `pipeline.set_params`, the pipeline
 * panel's form and the result cache all read `factor` through it.
 */

import { Frame } from "@molcrafts/molvis-core/molrs";
import {
  BaseModifier,
  ModifierCapability,
  type ModifierSchema,
  nextModifierId,
  type PipelineContext,
} from "@molcrafts/molvis-stage";

export const SCALE_X_KIND = "scale-x";
export const SCALE_X_LABEL = "Scale X";

export class ScaleXModifier extends BaseModifier {
  factor = 1;

  readonly schema: ModifierSchema = {
    params: {
      factor: {
        kind: "number",
        label: "Factor",
        description: "Multiplies every x coordinate",
        default: 1,
        min: 0,
        minExclusive: true,
      },
    },
    io: { reads: ["atoms.x"], writes: ["atoms.x"], produces: [] },
  };

  constructor() {
    super(nextModifierId(SCALE_X_KIND), SCALE_X_LABEL, new Set([ModifierCapability.TransformsData]));
  }

  apply(frame: Frame, _context: PipelineContext): Frame {
    const x = frame.get("atoms").copy("x") as Float64Array;
    for (let i = 0; i < x.length; i++) x[i] *= this.factor;

    // `Frame.set` stores a deep copy, so `next` never aliases the input.
    const next = new Frame();
    for (const name of frame.keys()) next.set(name, frame.get(name));
    next.box = frame.box;
    next.get("atoms").set("x", x);
    return next;
  }
}
