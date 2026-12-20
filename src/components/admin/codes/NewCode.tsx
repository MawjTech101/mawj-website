"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAccess } from "@/components/admin/access";
import { Head } from "@/components/admin/Head";
import { SecondStep } from "@/components/admin/SecondStep";
import { addressesIn } from "@/lib/dashboard/offers/addresses";
import { makeOffer, type Answers } from "@/lib/dashboard/offers/new-offer";
import type { Duration, Kind } from "@/lib/dashboard/offers/offer";
import { createOffersApi } from "@/lib/dashboard/offers/offers-api";
import { DURATION_TEXTS } from "@/lib/dashboard/offers/texts";
import { Choices, type Choice } from "./Choices";
import { MadeCode } from "./MadeCode";

const KINDS: Choice<Kind>[] = [
  { value: "code", label: "One person", note: "Whoever uses the code first" },
  { value: "chosen", label: "Chosen people", note: "Only their addresses, once each" },
  { value: "email", label: "A gift", note: "No code, also on an iPhone" },
];
const DURATIONS = (Object.entries(DURATION_TEXTS) as [Duration, string][]).map(([value, label]) => ({ value, label }));
const VALID_DAYS: Choice<number>[] = [30, 90, 365].map((value) => ({ value, label: `${value} days` }));

/** Three questions, then the code. */
export function NewCode() {
  const [code, setCode] = useState<string>();
  return (
    <>
      <Head>
        <h1>{code === undefined ? "New code" : "Here is the code"}</h1>
        <p>{code === undefined ? "It gives somebody Premium." : "Take it along now. Nobody can show it to you again."}</p>
      </Head>
      <SecondStep what="the codes">
        {code === undefined ? <Questions onMade={setCode} /> : <MadeCode code={code} />}
      </SecondStep>
    </>
  );
}

function Questions({ onMade }: { onMade: (code: string) => void }) {
  const { server, say } = useAccess();
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>({ kind: "code", duration: "month", validDays: 90, addresses: "" });
  const [problem, setProblem] = useState<{ text: string; isAddress: boolean }>();
  const [isBusy, setIsBusy] = useState(false);
  const { kind, duration, validDays, addresses } = answers;
  const found = addressesIn(addresses).length;

  const change = (next: Partial<Answers>) => {
    setAnswers({ ...answers, ...next });
    setProblem(undefined);
  };

  const make = async (event: FormEvent) => {
    event.preventDefault();
    if (isBusy) return;
    setIsBusy(true);
    const outcome = await makeOffer(createOffersApi(server), answers);
    setIsBusy(false);
    if ("addressProblem" in outcome) return setProblem({ text: outcome.addressProblem, isAddress: true });
    if ("problem" in outcome) return setProblem({ text: outcome.problem, isAddress: false });
    if (outcome.made.code !== null) return onMade(outcome.made.code);
    say("Done. They have Premium once they sign in with this address.");
    router.push("/admin/codes");
  };

  return (
    <form className="ad-in ad-questions" noValidate onSubmit={make}>
      <Choices title="Who is it for?" choices={KINDS} chosen={kind} onChoose={(value) => change({ kind: value })} />
      {kind !== "code" && (
        <div className="ad-field">
          <label htmlFor="addresses">{kind === "email" ? "Their email address" : "Their email addresses"}</label>
          <textarea
            id="addresses"
            rows={kind === "email" ? 1 : 4}
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            value={addresses}
            onChange={(event) => change({ addresses: event.target.value })}
            aria-invalid={problem?.isAddress || undefined}
            aria-describedby="addresses-hint problem"
          />
          <p id="addresses-hint" className="ad-aside" role="status">
            The address they sign in with.{found > 1 && ` ${found} addresses so far.`}
          </p>
        </div>
      )}
      <Choices title="How long is Premium?" choices={DURATIONS} chosen={duration} onChoose={(value) => change({ duration: value })} />
      {kind !== "email" && (
        <Choices title="How long can the code be used?" choices={VALID_DAYS} chosen={validDays} onChoose={(value) => change({ validDays: value })} />
      )}
      <div>
        <p id="problem" className="ad-problem" role="alert">
          {problem?.text}
        </p>
        <div className="ad-form-tools">
          <button type="submit" className="button" aria-disabled={isBusy || undefined}>
            {isBusy ? "One moment" : kind === "email" ? "Give Premium" : "Make the code"}
          </button>
          <Link href="/admin/codes">Back to the codes</Link>
        </div>
      </div>
    </form>
  );
}
