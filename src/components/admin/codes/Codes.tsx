"use client";

import Link from "next/link";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { useAccess } from "@/components/admin/access";
import { Count } from "@/components/admin/Count";
import { Failed } from "@/components/admin/Failed";
import { Head } from "@/components/admin/Head";
import { SecondStep } from "@/components/admin/SecondStep";
import { useAsk } from "@/components/admin/use-ask";
import { Waiting } from "@/components/admin/Waiting";
import { matches, openPlaces, type Filter, type Offer } from "@/lib/dashboard/offers/offer";
import { OfferList } from "@/lib/dashboard/offers/offer-list";
import { createOffersApi } from "@/lib/dashboard/offers/offers-api";
import { OfferTicket } from "./OfferTicket";
import { revokeQuestion } from "./revoke-question";

const FILTERS: Record<Filter, string> = { all: "All", active: "Open", used: "Used", over: "Over" };

/** How far below the window the next page is already asked for. */
const AHEAD = "400px";

/** Premium that the owner gives away: codes, and gifts by email. */
export function Codes() {
  const { step } = useAccess();
  return (
    <>
      {step !== "open" && (
        <Head>
          <h1>Codes</h1>
          <p>They give somebody Premium: a month, a year or forever.</p>
        </Head>
      )}
      <SecondStep what="the codes">
        <List />
      </SecondStep>
    </>
  );
}

function List() {
  const { server, say } = useAccess();
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const list = useMemo(() => new OfferList(createOffersApi(server), { onChange: redraw }), [server]);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [ask, dialog] = useAsk();
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => list.reload(), [list]);

  // The end of the list is in view: there is room for more. It is looked at again after every change, so a filter that
  // hides a whole page goes on.
  useEffect(() => {
    if (!end.current) return;
    const watcher = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !list.hasFailed) list.loadMore();
      },
      { rootMargin: AHEAD },
    );
    watcher.observe(end.current);
    return () => watcher.disconnect();
  });

  const revoke = async (offer: Offer) => {
    const isDone = await ask({ ...revokeQuestion(offer), onConfirm: (isChosen) => list.revoke(offer, offer.revokedAt !== null || isChosen) });
    if (isDone) say("Done.");
  };

  const now = new Date();
  const { offers } = list;
  if (!offers) {
    return (
      <>
        <Head>
          <h1>Codes</h1>
        </Head>
        {list.hasFailed ? (
          <div className="ad-in ad-parts">
            <Failed text="The codes did not load." onRetry={() => list.retry()} />
          </div>
        ) : (
          <Waiting />
        )}
      </>
    );
  }
  const active = offers.filter((offer) => openPlaces(offer, now) > 0).length;
  const shown = offers.filter((offer) => matches(offer, { filter, search }, now));

  return (
    <>
      <Head>
        <h1>
          {offers.length === 0 && "Give somebody Premium"}
          {offers.length > 0 && (list.hasMore || active === 0) && (active === 0 ? "No code is open" : "Codes")}
          {offers.length > 0 && !list.hasMore && active > 0 && (
            <>
              <Count name="codes" value={active} /> {active === 1 ? "code is" : "codes are"} still open
            </>
          )}
        </h1>
        <p>
          {offers.length === 0
            ? "A code for a friend, for people you choose, or a gift to an email address."
            : "A code or a gift gives somebody Premium: a month, a year or forever."}
        </p>
        <div className="ad-head-tools">
          <Link className="button" href="/admin/codes/new">
            {offers.length === 0 ? "Make the first code" : "New code"}
          </Link>
        </div>
      </Head>

      <div className="ad-in ad-codes">
        {offers.length > 0 && (
          <div className="ad-sift">
            <div role="group" aria-label="Show">
              {(Object.keys(FILTERS) as Filter[]).map((name) => (
                <button key={name} type="button" aria-pressed={name === filter} onClick={() => setFilter(name)}>
                  {FILTERS[name]}
                </button>
              ))}
            </div>
            <input
              className="ad-search"
              type="search"
              aria-label="Find an address"
              placeholder="Find an address"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        )}

        {offers.length === 0 && (
          <ol className="ad-to-come">
            <li>
              <b>One person</b> Whoever uses the code first has Premium.
            </li>
            <li>
              <b>Chosen people</b> Only their addresses can use it, once each.
            </li>
            <li>
              <b>A gift</b> No code. They have Premium when they sign in, also on an iPhone.
            </li>
          </ol>
        )}

        <ul className="ad-tickets">
          {shown.map((offer) => (
            <OfferTicket
              key={offer.id}
              offer={offer}
              now={now}
              search={search}
              isOpen={open.has(offer.id)}
              onOpen={() => setOpen(new Set([...open, offer.id]))}
              onRevoke={() => void revoke(offer)}
            />
          ))}
        </ul>
        {offers.length > 0 && shown.length === 0 && !list.hasMore && <p className="ad-empty">Nothing here.</p>}
        {list.hasFailed && <Failed text="The rest did not load." onRetry={() => list.retry()} />}
        <div ref={end} />
      </div>
      {dialog}
    </>
  );
}
