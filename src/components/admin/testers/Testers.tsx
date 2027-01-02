"use client";

import { useRef, useState } from "react";
import { useAccess } from "@/components/admin/access";
import { Failed } from "@/components/admin/Failed";
import { Head } from "@/components/admin/Head";
import { Line } from "@/components/admin/Line";
import { useAsk } from "@/components/admin/use-ask";
import { Waiting } from "@/components/admin/Waiting";
import { GOAL, GOAL_DAYS, PHONES, STATIONS, at, several } from "@/lib/dashboard/people";
import { JOIN_PAGE } from "@/lib/site";
import { PLATFORMS, toCsv, type Status, type Tester } from "@/lib/testers";
import { Path } from "./Path";
import { Person } from "./Person";
import { TestersHead } from "./TestersHead";

/** As long as the row in admin-testers.css takes to leave. */
const LEAVE_MS = 420;
/** With more people than this, looking for one takes longer than typing. */
const ENOUGH_TO_SEARCH = 12;

const DONE: Record<Status, string> = { new: "waiting again", invited: "invited", joined: "in the test" };

const EMPTY: Record<Status, string> = {
  new: "Nobody waits. Whoever signs up on the website comes here first.",
  invited: "Nobody is on the way. Invite the people under Waiting, and mark them there.",
  joined: "Nobody has joined yet. The Play Console and TestFlight show who has. Mark them under Invited.",
};

const order = (status: Status) => STATIONS.findIndex((station) => station.status === status);

const pause = () =>
  new Promise((done) => setTimeout(done, document.documentElement.classList.contains("motion") ? LEAVE_MS : 0));

function saveFile(name: string, text: string) {
  const address = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: address, download: name });
  link.click();
  URL.revokeObjectURL(address);
}

/** The people who want to test Plant AI, and what the owner does for them next. */
export function Testers() {
  const { testers } = useAccess();
  if (testers.all) return testers.all.length === 0 ? <Nobody /> : <Board all={testers.all} />;
  if (!testers.hasFailed) return <Waiting />;
  return (
    <div className="ad-in ad-parts">
      <Failed text="The list did not load. Check your connection." onRetry={testers.load} />
    </div>
  );
}

function Board({ all }: { all: Tester[] }) {
  const { testers, say } = useAccess();
  const [station, setStation] = useState<Status>("new");
  const [search, setSearch] = useState("");
  const [leaving, setLeaving] = useState<{ ids: ReadonlySet<string>; way: "on" | "back" }>();
  const [ask, dialog] = useAsk();
  const list = useRef<HTMLDivElement>(null);

  /** People leave the list in the direction of their new station. One word at the lower edge leads them back. */
  const move = async (people: readonly Tester[], status: Status, isUndo = false) => {
    if (people.length === 0) return;
    const saved = await testers.move(people, status);
    const moved = people.filter(({ id }) => saved.has(id));
    if (moved.length > 0) {
      setLeaving({ ids: saved, way: order(status) > order(people[0].status) ? "on" : "back" });
      await pause();
      testers.show(saved, status);
      setLeaving(undefined);
    }
    if (moved.length < people.length) {
      say(`${moved.length} of ${people.length} saved. Check your connection and try the others again.`);
      return;
    }
    const who = moved.length === 1 ? `${moved[0].email} is` : `${moved.length} people are`;
    const back = moved.map((tester) => ({ ...tester, status }));
    say(`${who} ${DONE[status]}.`, isUndo ? undefined : () => void move(back, people[0].status, true));
  };

  const remove = async (tester: Tester) => {
    const isDone = await ask({
      title: "Delete this person?",
      text: `${tester.email} goes from the list for good.`,
      confirm: "Delete",
      cancel: "Keep",
      onConfirm: async () => ((await testers.remove(tester)) ? null : "Not deleted. Check your connection and try again."),
    });
    if (!isDone) return;
    say(`${tester.email} is deleted.`);
    list.current?.focus();
  };

  const here = at(all, station).filter(({ email }) => email.includes(search.trim().toLowerCase()));
  const groups = PLATFORMS.map((platform) => ({ platform, people: at(here, station, platform) })).filter(
    ({ people }) => people.length > 0,
  );

  return (
    <div className="ad-in ad-testers">
      <TestersHead all={all} onInvite={(people) => move(people, "invited")} />
      <div className="ad-sift">
        <Path all={all} station={station} onStation={setStation} />
        {all.length > ENOUGH_TO_SEARCH && (
          <input
            className="ad-search"
            type="search"
            aria-label="Find an address"
            placeholder="Find an address"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        )}
      </div>

      <div ref={list} className="ad-people" tabIndex={-1} aria-label={STATIONS[order(station)].name} role="region">
        {groups.length === 0 && <p className="ad-empty">{search.trim() ? "No such address here." : EMPTY[station]}</p>}
        {groups.map(({ platform, people }) => (
          <section key={`${station}-${platform}`}>
            <h2>
              {PHONES[platform]} <span>{people.length}</span>
            </h2>
            <ul>
              {people.map((tester) => (
                <Person
                  key={tester.id}
                  tester={tester}
                  leaving={leaving?.ids.has(tester.id) ? leaving.way : undefined}
                  onMove={(status) => void move([tester], status)}
                  onDelete={() => void remove(tester)}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <button type="button" className="ad-quiet" onClick={() => saveFile("plant-ai-testers.csv", toCsv(all))}>
        Save {several(all.length, "person", "people")} as a spreadsheet
      </button>
      {dialog}
    </div>
  );
}

function Nobody() {
  return (
    <div className="ad-in ad-testers">
      <Head>
        <h1>Testers</h1>
        <p>
          Nobody has signed up yet. Google wants {GOAL} testers on Android for {GOAL_DAYS} days before the app can go public. Send this page to
          people who like plants.
        </p>
      </Head>
      <Line text={JOIN_PAGE.replace("https://www.", "")} copies={JOIN_PAGE} action="Copy the address">
        <a href="/plantai/test" target="_blank">
          Open the page
        </a>
      </Line>
      <ol className="ad-to-come">
        <li>
          <b>They sign up</b> and wait here, with their phone and their address.
        </li>
        <li>
          <b>You invite them</b> in the Play Console or TestFlight, with one copied list.
        </li>
        <li>
          <b>They join</b> with that invitation. Mark them here as joined.
        </li>
      </ol>
    </div>
  );
}
