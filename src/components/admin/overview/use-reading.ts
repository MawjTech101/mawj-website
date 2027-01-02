import { useCallback, useEffect, useRef, useState } from "react";
import type { NotConnected, Reading } from "@/lib/dashboard/overview/stats-api";

/** The answers of this visit, so that coming back to the page does not begin with empty places. */
const known = new Map<string, unknown>();

export const forgetReadings = () => known.clear();

export interface Loaded<T> {
  reading: Reading<T> | NotConnected | undefined;
  error: unknown;
  load: () => void;
  /** An answer that came in another way. */
  show: (reading: Reading<T>) => void;
}

/** One part of the numbers. It loads by itself, and when it fails the others do not notice. */
export function useReading<T>(name: string, ask: () => Promise<Reading<T> | NotConnected>): Loaded<T> {
  const [reading, setReading] = useState(() => known.get(name) as Reading<T> | NotConnected | undefined);
  const [error, setError] = useState<unknown>();
  /** Counts the questions: an answer to an older one comes too late. */
  const question = useRef(0);

  const show = useCallback(
    (answer: Reading<T> | NotConnected) => {
      known.set(name, answer);
      setError(undefined);
      setReading(answer);
    },
    [name],
  );
  const load = useCallback(() => {
    const mine = ++question.current;
    const ifNewest = <A,>(use: (answer: A) => void) => (answer: A) => void (mine === question.current && use(answer));
    ask().then(ifNewest(show), ifNewest(setError));
  }, [ask, show]);

  useEffect(load, [load]);

  return { reading, error, load, show };
}

export const isConnected = <T>(reading: Reading<T> | NotConnected | undefined): reading is Reading<T> =>
  reading !== undefined && "answer" in reading;
