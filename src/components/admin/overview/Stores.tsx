import Link from "next/link";
import { useAccess } from "@/components/admin/access";
import { Icon } from "@/components/admin/icons";
import { GOAL, at } from "@/lib/dashboard/people";
import { Card } from "./Card";
import { Meter } from "./Meter";

/** Only Apple and Google know how often the app was downloaded. */
const STORES = [
  { name: "App Store", note: "Analytics, for the iPhone", address: "https://appstoreconnect.apple.com/analytics" },
  { name: "Google Play", note: "Statistics, for Android", address: "https://play.google.com/console" },
];

/** The way to the downloads, and how far the test on Android is. */
export function Stores() {
  const { testers } = useAccess();
  return (
    <Card id="stores" title="Downloads" note="Counted by the two stores" width={4}>
      <ul className="ad-stores">
        {STORES.map(({ name, note, address }) => (
          <li key={name}>
            <a href={address} target="_blank" rel="noreferrer">
              <span>
                {name}
                <small>{note}</small>
              </span>
              <Icon name="away" />
            </a>
          </li>
        ))}
      </ul>
      {testers.all && (
        <div className="ad-stores-test">
          <Meter label="Testers on Android" value={at(testers.all, "joined", "android").length} most={GOAL} />
          <Link href="/admin/testers">See the testers</Link>
        </div>
      )}
    </Card>
  );
}
