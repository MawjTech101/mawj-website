"use client";

import { useEffect, useRef, useState } from "react";
import { deleteTester, loadTesters, setStatus, type Result, type Trouble } from "@/lib/plantai-admin";
import { PLATFORMS, STATUSES, toAddresses, toCsv, type Platform, type Status, type Tester } from "@/lib/testers";
import { STATUS_NAMES, TesterRow } from "./TesterRow";

const PHONES: Record<Platform, string> = { android: "Android", iphone: "iPhone" };

function saveFile(name: string, text: string) {
  const address = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: address, download: name });
  link.click();
  URL.revokeObjectURL(address);
}

/** The list of the people who want to test Plant AI, and nothing else. */
export function Testers({ email, onSignedOut }: { email: string; onSignedOut: () => void }) {
  const [result, setResult] = useState<Result<Tester[]>>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isGone = false;
    void loadTesters().then((loaded) => {
      if (isGone) return;
      if (!loaded.ok && loaded.trouble === "signed-out") onSignedOut();
      else setResult(loaded);
    });
    return () => {
      isGone = true;
    };
    // Signing out is the same for every attempt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  if (!result) return <p role="status">One moment</p>;
  if (result.ok) return <List first={result.value} onSignedOut={onSignedOut} />;
  const isRefused = result.trouble === "refused";
  return (
    <div className="ad-stop">
      <h1>{isRefused ? "No access yet" : "The list did not load"}</h1>
      <p role="alert">{isRefused ? `${email} is not an admin.` : "Check your connection and try again."}</p>
      <button type="button" className="button" onClick={() => setAttempt((n) => n + 1)}>
        Try again
      </button>
    </div>
  );
}

const NOT_SAVED: Record<Exclude<Trouble, "signed-out">, string> = {
  refused: "Not saved. This address may not change the list any more.",
  failed: "Not saved. Check your connection and try again.",
};

function List({ first, onSignedOut }: { first: Tester[]; onSignedOut: () => void }) {
  const [testers, setTesters] = useState(first);
  const [platform, setPlatform] = useState<Platform>("android");
  const [only, setOnly] = useState<Status | "all">("all");
  const [note, setNote] = useState("");
  const headline = useRef<HTMLHeadingElement>(null);

  const onPhone = testers.filter((tester) => tester.platform === platform);
  const shown = onPhone.filter((tester) => only === "all" || tester.status === only);

  const remove = (id: string) => setTesters((list) => list.filter((tester) => tester.id !== id));

  /** True when the change is in the database. Otherwise the list stays as it was, and the note says why. */
  const isSaved = (result: Result<boolean>, tester: Tester) => {
    if (result.ok && result.value) return true;
    if (result.ok) {
      remove(tester.id);
      setNote(`${tester.email} was not in the list any more.`);
    } else if (result.trouble === "signed-out") onSignedOut();
    else setNote(NOT_SAVED[result.trouble]);
    return false;
  };

  const changeStatus = async (tester: Tester, status: Status) => {
    if (!isSaved(await setStatus(tester.id, status), tester)) return;
    setTesters((list) => list.map((other) => (other.id === tester.id ? { ...other, status } : other)));
    setNote(`${tester.email}: ${STATUS_NAMES[status].toLowerCase()}`);
  };

  const deleteForGood = async (tester: Tester) => {
    if (!isSaved(await deleteTester(tester.id), tester)) return;
    remove(tester.id);
    setNote(`${tester.email} is deleted.`);
    headline.current?.focus();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toAddresses(shown));
      setNote(shown.length === 1 ? "1 address copied." : `${shown.length} addresses copied.`);
    } catch {
      setNote("Copying did not work. Take the CSV file.");
    }
  };

  return (
    <>
      <h1 ref={headline} tabIndex={-1}>
        {testers.length === 1 ? "1 person wants" : `${testers.length} people want`} to test Plant AI
      </h1>

      <div className="ad-phones" role="group" aria-label="Phone">
        {PLATFORMS.map((name) => (
          <button key={name} type="button" aria-pressed={name === platform} onClick={() => setPlatform(name)}>
            {PHONES[name]} <span>{testers.filter((tester) => tester.platform === name).length}</span>
          </button>
        ))}
      </div>

      <div className="ad-tools">
        <label>
          Show{" "}
          <select value={only} onChange={(event) => setOnly(event.target.value as Status | "all")}>
            <option value="all">Everybody</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_NAMES[status]}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="button" onClick={copy} disabled={shown.length === 0}>
          Copy addresses
        </button>
        <button
          type="button"
          className="ad-quiet"
          onClick={() => saveFile(`plant-ai-${platform}.csv`, toCsv(shown))}
          disabled={shown.length === 0}
        >
          Save as CSV
        </button>
        <p className="ad-note" role="status">
          {note}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="ad-empty">{onPhone.length === 0 ? `Nobody with ${PHONES[platform]} yet.` : "Nobody with this status."}</p>
      ) : (
        <ul className="ad-list">
          {shown.map((tester) => (
            <TesterRow key={tester.id} tester={tester} onStatus={changeStatus} onDelete={deleteForGood} />
          ))}
        </ul>
      )}
    </>
  );
}
