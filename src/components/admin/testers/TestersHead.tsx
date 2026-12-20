"use client";

import { useState, type ReactNode } from "react";
import { useAccess } from "@/components/admin/access";
import { Count } from "@/components/admin/Count";
import { Head } from "@/components/admin/Head";
import { PHONES, at, goalText, isSince, several } from "@/lib/dashboard/people";
import { PLATFORMS, toAddresses, type Platform, type Tester } from "@/lib/testers";
import { Twelve } from "./Twelve";

/** Where people of each phone are invited. */
const STORES: Record<Platform, { place: string; name: string; address: string }> = {
  android: { place: "the testers in the Play Console", name: "Play Console", address: "https://play.google.com/console" },
  iphone: { place: "TestFlight", name: "App Store Connect", address: "https://appstoreconnect.apple.com/apps" },
};

interface TestersHeadProps {
  all: Tester[];
  onInvite: (people: Tester[]) => Promise<void>;
}

/** What waits for the owner on this page, how to do it, and how far it is to the twelve. */
export function TestersHead({ all, onInvite }: TestersHeadProps) {
  const waiting = at(all, "new");
  const joined = at(all, "joined", "android").length;
  const invited = at(all, "invited", "android").length;

  return (
    <Head inWater={<Twelve joined={joined} invited={invited} />}>
      {waiting.length > 0 ? (
        <Invite waiting={waiting} goal={goalText(joined)} onInvite={onInvite} />
      ) : (
        <>
          <h1>{quietTitle(at(all, "invited").length)}</h1>
          <p>{goalText(joined)}</p>
        </>
      )}
    </Head>
  );
}

/** Nobody waits. */
function quietTitle(invited: number): ReactNode {
  if (invited === 0) return "Everybody who signed up is in";
  return (
    <>
      <Count name="invited" value={invited} /> {invited === 1 ? "person has" : "people have"} an invitation and did not join yet
    </>
  );
}

interface InviteProps {
  waiting: Tester[];
  goal: string;
  onInvite: (people: Tester[]) => Promise<void>;
}

/** Two steps for each kind of phone: take the addresses to its store, then come back and mark the people. */
function Invite({ waiting, goal, onInvite }: InviteProps) {
  const { before, say } = useAccess();
  /** The people whose addresses were copied. Who signs up after that is not marked by accident. */
  const [taken, setTaken] = useState<{ platform: Platform; people: Tester[] }>();
  const news = waiting.filter((tester) => isSince(tester, before)).length;
  const groups = PLATFORMS.map((platform) => ({ platform, people: at(waiting, "new", platform) })).filter(
    ({ people }) => people.length > 0,
  );

  const copy = async (platform: Platform, people: Tester[]) => {
    try {
      await navigator.clipboard.writeText(toAddresses(people));
      setTaken({ platform, people });
    } catch {
      say("Copying did not work. Mark the addresses and copy them by hand.");
    }
  };
  const invite = async () => {
    if (!taken) return;
    await onInvite(taken.people);
    setTaken(undefined);
  };

  return (
    <>
      <h1>
        <Count name="waiting" value={waiting.length} from={waiting.length - news} />{" "}
        {waiting.length === 1 ? "person" : "people"} can be invited now
      </h1>
      <p role="status">
        {taken
          ? `${several(taken.people.length, "address", "addresses")} copied. Add ${taken.people.length === 1 ? "it" : "them"} to ${STORES[taken.platform].place}, then come back.`
          : goal}
      </p>
      <div className="ad-head-tools">
        {taken ? (
          <>
            <button type="button" className="button" onClick={invite}>
              Mark {taken.people.length === 1 ? "as invited" : `${taken.people.length} as invited`}
            </button>
            <a href={STORES[taken.platform].address} target="_blank" rel="noreferrer">
              Open {STORES[taken.platform].name}
            </a>
          </>
        ) : (
          groups.map(({ platform, people }, i) => (
            <button
              key={platform}
              type="button"
              className={i === 0 ? "button" : "button ad-glass"}
              onClick={() => copy(platform, people)}
            >
              Copy {several(people.length, `${PHONES[platform]} address`, `${PHONES[platform]} addresses`)}
            </button>
          ))
        )}
      </div>
    </>
  );
}
