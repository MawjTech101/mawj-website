import { useCallback, useEffect, useMemo, useState } from "react";
import { withStatus } from "@/lib/dashboard/people";
import { deleteTester, loadTesters, setStatus, type Result, type Trouble } from "@/lib/plantai-admin";
import type { Status, Tester } from "@/lib/testers";

/** How many changes are on their way at the same time. */
const AT_ONCE = 5;

export interface TesterList {
  /** Undefined until they are there. */
  all: Tester[] | undefined;
  hasFailed: boolean;
  load: () => void;
  /** Moves people on the server. Gives back those whose change was saved; the list here changes with `show`. */
  move: (people: readonly Tester[], status: Status) => Promise<Set<string>>;
  /** Changes the list here to what the server already has. */
  show: (ids: ReadonlySet<string>, status: Status) => void;
  remove: (tester: Tester) => Promise<boolean>;
}

/** The list, shared by the pages: it is there at once when the owner comes back to one of them. */
export function useTesters(leave: (trouble: Exclude<Trouble, "failed">) => void): TesterList {
  const [all, setAll] = useState<Tester[]>();
  const [hasFailed, setHasFailed] = useState(false);

  const load = useCallback(() => {
    void loadTesters().then((loaded) => {
      if (loaded.ok) setAll(loaded.value);
      else if (loaded.trouble !== "failed") leave(loaded.trouble);
      setHasFailed(!loaded.ok);
    });
  }, [leave]);

  useEffect(load, [load]);

  const drop = useCallback((id: string) => setAll((list) => list?.filter((tester) => tester.id !== id)), []);

  /** False: the change is not saved. Somebody who is gone on the server goes here as well. */
  const isSaved = useCallback(
    (result: Result<boolean>, { id }: Tester): boolean => {
      if (!result.ok && result.trouble !== "failed") leave(result.trouble);
      if (result.ok && !result.value) drop(id);
      return result.ok && result.value;
    },
    [leave, drop],
  );

  const move = useCallback(
    async (people: readonly Tester[], status: Status) => {
      const saved = new Set<string>();
      for (let i = 0; i < people.length; i += AT_ONCE) {
        const some = people.slice(i, i + AT_ONCE);
        const results = await Promise.all(some.map((tester) => setStatus(tester.id, status)));
        some.filter((tester, j) => isSaved(results[j], tester)).forEach(({ id }) => saved.add(id));
        if (results.some((result) => !result.ok)) break;
      }
      return saved;
    },
    [isSaved],
  );

  const show = useCallback(
    (ids: ReadonlySet<string>, status: Status) => setAll((list) => list && withStatus(list, ids, status)),
    [],
  );

  const remove = useCallback(
    async (tester: Tester) => {
      const result = await deleteTester(tester.id);
      const isDone = isSaved(result, tester);
      if (isDone) drop(tester.id);
      return isDone || result.ok;
    },
    [isSaved, drop],
  );

  return useMemo(
    () => ({ all, hasFailed, load, move, show, remove }),
    [all, hasFailed, load, move, show, remove],
  );
}
