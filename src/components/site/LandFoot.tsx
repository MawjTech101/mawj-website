import { Edge } from "./Edge";

/** The lower edge of a part with solid ground, where the sea begins again. */
export function LandFoot() {
  return (
    <div className="land-foot" aria-hidden="true">
      <Edge />
    </div>
  );
}
