import { ASKED_DAYS, METRICS, periodOf, readDays, type Length, type Metric } from "../dashboard/overview/days.ts";
import { ServerError, type Json, type Server } from "../dashboard/server.ts";

/** The edge function of Plant AI that knows the key of the MCP. */
export const FUNCTION = "owner-access";

const NAMES: Record<Metric, string> = {
  visit: "People who came to the website by a link of ours",
  store: "Of these, went on to the App Store",
  people: "New people: scanned a plant or made an account for the first time",
  plants_identified: "Plants identified",
  plants_saved: "Plants added",
  problems_found: "Plant problems found",
  doctor_answers: "Answers of Plant Doctor",
};

const dayOf = (date: Date): string => date.toISOString().slice(0, 10);

/** Each number in the last days, and in as many days before them. Null there: nobody has counted yet on all of them. */
export function countedIn(answer: unknown, length: Length) {
  const { last, series } = readDays(answer);
  const counted = METRICS.map((metric) => {
    const { total, before, days } = periodOf(series[metric], last, length);
    const { since } = series[metric];
    return [metric, { what: NAMES[metric], total, total_before: before?.total ?? null, counted_since: since && dayOf(since), per_day: days }];
  });
  return { last_day: dayOf(last), ...Object.fromEntries(counted) };
}

/**
 * Everything on the overview of the dashboard. Each part is a request of its own, so one that fails only says so. Without
 * the right key there is nothing to show at all.
 */
export async function readOverview(server: Server, length: Length): Promise<Json> {
  const ask = async (body: Json) => {
    const given = await server.call(FUNCTION, body);
    return given.not_connected === true ? "not connected" : given.answer;
  };
  const card = (name: string) => ask({ do: "card", card: name });
  const parts: Record<string, Promise<unknown>> = {
    days: ask({ do: "days", args: { days: ASKED_DAYS } }).then((answer) => countedIn(answer, length)),
    links: ask({ do: "links", args: { days: length } }),
    people_and_plans: card("numbers"),
    income_last_28_days: card("subscriptions"),
    errors_last_14_days: card("problems"),
    since_the_first_day: card("milestones"),
    testers: ask({ do: "testers" }),
  };
  const read = await Promise.all(
    Object.entries(parts).map(async ([name, part]) => {
      try {
        return [name, await part] as const;
      } catch (e) {
        if (e instanceof ServerError && e.code === "unauthenticated") throw e;
        return [name, { failed: e instanceof ServerError ? e.code : "odd_answer" }] as const;
      }
    }),
  );
  return { days_shown: length, ...Object.fromEntries(read) };
}
