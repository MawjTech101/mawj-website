import { Count } from "@/components/admin/Count";
import { STATIONS, at } from "@/lib/dashboard/people";
import type { Status, Tester } from "@/lib/testers";

interface PathProps {
  all: Tester[];
  station: Status;
  onStation: (status: Status) => void;
}

/** The way through the test with its three stations, and how many people are at each. */
export function Path({ all, station, onStation }: PathProps) {
  return (
    <div className="ad-path" role="group" aria-label="Where people are">
      {STATIONS.map(({ status, name }) => (
        <button key={status} type="button" aria-pressed={status === station} onClick={() => onStation(status)}>
          <span className="ad-path-dot" aria-hidden="true" />
          <Count name={`station-${status}`} value={at(all, status).length} />
          <span className="ad-path-name">{name}</span>
        </button>
      ))}
    </div>
  );
}
