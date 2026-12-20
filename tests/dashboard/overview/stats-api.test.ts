import assert from "node:assert/strict";
import { test } from "node:test";
import { refusalOf } from "../refusal.ts";
import { createStatsApi } from "../../../src/lib/dashboard/overview/stats-api.ts";

const READ_AT = "2026-12-19T12:05:00.000Z";
const MILESTONE = {
  what: "people",
  total: 12437,
  last_30_days: 320,
  shown_as: 12400,
  is_shown: true,
};
const NUMBERS = {
  people: { guests: 5, accounts: 4, new: 2 },
  plans: { free: 6, trial: 1, subscription: 1, gift: 1, test: 2 },
  plants: 20,
  photos: 31,
  month: { identified: 12, diagnosed: 3, answers: 8 },
  free_scans: { today: 4, warning: 200, stop: 2000 },
  refused_photos_today: 1,
  reports: 2,
};
const PROBLEM = {
  title: "StateError",
  count: 150,
  users: null,
  first_seen: "2026-12-10T21:19:55.000Z",
  last_seen: null,
  version: "plantai@2.0.0",
  url: "https://mawjtech.sentry.io/issues/1/",
};

function setup(answer: unknown) {
  const calls: unknown[] = [];
  const api = createStatsApi({
    call: (name, body) => {
      calls.push([name, body]);
      return Promise.resolve(answer as Record<string, unknown>);
    },
  });
  return { api, calls };
}
const given = (answer: unknown) => setup({ answer, read_at: READ_AT }).api;
const readAt = new Date(READ_AT);

test("stats: each card asks for itself", async () => {
  const { api, calls } = setup({ answer: [MILESTONE], read_at: READ_AT });
  const milestone = {
    what: "people",
    total: 12437,
    last30Days: 320,
    shownAs: 12400,
    isShown: true,
  };
  assert.deepEqual(await api.milestones(), { answer: [milestone], readAt });
  assert.deepEqual(await api.show("people", false), {
    answer: [milestone],
    readAt,
  });
  await api.subscriptions().catch(() => {});
  await api.numbers().catch(() => {});
  await api.problems().catch(() => {});
  assert.deepEqual(calls, [
    ["dashboard-stats", { action: "read", card: "milestones" }],
    ["dashboard-stats", { action: "show", number: "people", is_shown: false }],
    ["dashboard-stats", { action: "read", card: "subscriptions" }],
    ["dashboard-stats", { action: "read", card: "numbers" }],
    ["dashboard-stats", { action: "read", card: "problems" }],
  ]);
});

test("stats: the numbers of the app and of RevenueCat", async () => {
  assert.deepEqual(await given(NUMBERS).numbers(), { answer: NUMBERS, readAt });
  const money = {
    active_subscriptions: 340,
    active_trials: null,
    revenue: 2100.5,
    mrr: -3,
    currency: "EUR",
  };
  assert.deepEqual(await given(money).subscriptions(), { answer: money, readAt });
});

test("stats: the open problems, and only a link to Sentry is one", async () => {
  const { answer } = (await given([PROBLEM]).problems()) as {
    answer: unknown[];
  };
  assert.deepEqual(answer, [
    {
      title: "StateError",
      count: 150,
      users: null,
      firstSeen: new Date(PROBLEM.first_seen),
      lastSeen: null,
      version: "plantai@2.0.0",
      url: PROBLEM.url,
    },
  ]);
  const inEurope = "https://de.sentry.io/organizations/mawjtech/issues/1/";
  const card = await given([{ ...PROBLEM, url: inEurope }]).problems();
  assert.deepEqual("answer" in card && card.answer[0].url, inEurope);
  for (const url of ["javascript:alert(1)", "https://sentry.io.evil.example"]) {
    const card = await given([{ ...PROBLEM, url }]).problems();
    assert.deepEqual("answer" in card && card.answer[0].url, null);
  }
});

test("stats: a service that is not connected", async () => {
  const { api } = setup({ not_connected: true });
  assert.deepEqual(await api.subscriptions(), { isNotConnected: true });
  assert.deepEqual(await api.problems(), { isNotConnected: true });
});

test("stats: an odd answer is no number", async () => {
  type Api = ReturnType<typeof createStatsApi>;
  const odd: [unknown, (api: Api) => Promise<unknown>][] = [
    [{ answer: [MILESTONE] }, (api) => api.milestones()],
    [{ answer: [MILESTONE], read_at: "x" }, (api) => api.milestones()],
    [{ answer: {}, read_at: READ_AT }, (api) => api.milestones()],
    [{ answer: [{ ...MILESTONE, total: "7" }], read_at: READ_AT }, (api) => api.milestones()],
    [{ answer: { ...NUMBERS, plants: null }, read_at: READ_AT }, (api) => api.numbers()],
    [{ answer: { ...NUMBERS, plans: {} }, read_at: READ_AT }, (api) => api.numbers()],
    [{ answer: { mrr: "7" }, read_at: READ_AT }, (api) => api.subscriptions()],
    [{ answer: [{ title: 7 }], read_at: READ_AT }, (api) => api.problems()],
  ];
  for (const [answer, read] of odd) {
    const e = await refusalOf(() => read(setup(answer).api));
    assert.deepEqual(e.code, "odd_answer");
  }
});
