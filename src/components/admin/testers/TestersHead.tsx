"use client";

import { useState } from "react";
import { useAccess } from "@/components/admin/access";
import { Head } from "@/components/admin/Head";
import { PHONES, at, goalText, several } from "@/lib/dashboard/people";
import { PLATFORMS, toAddresses, type Platform, type Tester } from "@/lib/testers";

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
  const goal = goalText(at(all, "joined", "android").length);

  return (
    <Head>
      <h1>Testers</h1>
      {waiting.length > 0 ? <Invite waiting={waiting} goal={goal} onInvite={onInvite} /> : <p>{goal}</p>}
    </Head>
  );
}

interface InviteProps {
  waiting: Tester[];
  goal: string;
  onInvite: (people: Tester[]) => Promise<void>;
}

/** Two steps for each kind of phone: take the addresses to its store, then come back and mark the people. */
function Invite({ waiting, goal, onInvite }: InviteProps) {
  const { say } = useAccess();
  /** The people whose addresses were copied. Who signs up after that is not marked by accident. */
  const [taken, setTaken] = useState<{ platform: Platform; people: Tester[] }>();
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
      <p role="status">
        {taken
          ? `${several(taken.people.length, "address", "addresses")} copied. Add ${taken.people.length === 1 ? "it" : "them"} to ${STORES[taken.platform].place}, then come back.`
          : `${several(waiting.length, "person", "people")} can be invited now. ${goal}`}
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
              className={i === 0 ? "button" : "ad-quiet"}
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
