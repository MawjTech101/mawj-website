import { isOver, openPlaces, shownPeople, type Offer } from "@/lib/dashboard/offers/offer";
import { dayText, offerAction, offerStatus, offerTitle, personName, personStatus } from "@/lib/dashboard/offers/texts";

interface OfferTicketProps {
  offer: Offer;
  now: Date;
  search: string;
  /** Whether all of its people are shown. */
  isOpen: boolean;
  onOpen: () => void;
  onRevoke: () => void;
}

/** One code or gift as a ticket: what it gives, who has used it, and who still may. */
export function OfferTicket({ offer, now, search, isOpen, onOpen, onRevoke }: OfferTicketProps) {
  const status = offerStatus(offer, now);
  const action = offerAction(offer, now);
  const people = shownPeople(offer, search, isOpen);
  // For a gift by email the line above says it already.
  const isSaid = (usedAt: Date | null) => offer.kind === "email" && !usedAt;

  return (
    <li className="ad-ticket" data-over={isOver(offer, now) || undefined} data-free={openPlaces(offer, now) > 0 || undefined}>
      <p className="ad-stub">
        {offer.codeHint === null ? "Gift" : `…${offer.codeHint}`}
      </p>
      <div className="ad-ticket-what">
        <h2>{offerTitle(offer)}</h2>
        {status && <p>{status}</p>}
        <small>Made {dayText(offer.createdAt)}</small>
      </div>
      <ul className="ad-ticket-who">
        {people.map((person, i) => (
          <li key={`${person.email}-${i}`}>
            {personName(person)}
            {!isSaid(person.usedAt) && <small>{personStatus(person, now)}</small>}
          </li>
        ))}
        {people.length < offer.people.length && (
          <li>
            <button type="button" className="ad-quiet" onClick={onOpen}>
              Show all {offer.people.length}
            </button>
          </li>
        )}
      </ul>
      {action && (
        <button type="button" className="ad-next" aria-label={`${action}: ${offerTitle(offer)}`} onClick={onRevoke}>
          {offer.revokedAt ? "End it" : "Revoke"}
        </button>
      )}
    </li>
  );
}
