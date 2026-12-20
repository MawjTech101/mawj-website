/** The same client as in the app. Public: it works only on the addresses that are set for it in Google Cloud. */
const CLIENT_ID = "853381333204-bjaoqqhortkd55uepc4gv51holbh8ati.apps.googleusercontent.com";
/** Only people with an address of ours come in. The database has its own list of admins and decides in the end. */
export const DOMAIN = "mawjtech.com";
const SCRIPT = "https://accounts.google.com/gsi/client";

interface GoogleId {
  initialize(options: { client_id: string; nonce: string; hd: string; callback: (answer: { credential: string }) => void }): void;
  renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

let script: Promise<GoogleId> | undefined;

function loadGoogle(): Promise<GoogleId> {
  script ??= new Promise<GoogleId>((resolve, reject) => {
    const tag = document.createElement("script");
    const fail = () => {
      script = undefined;
      tag.remove();
      reject(new Error("Google's sign-in did not load"));
    };
    tag.src = SCRIPT;
    tag.async = true;
    tag.onload = () => (window.google ? resolve(window.google.accounts.id) : fail());
    tag.onerror = fail;
    document.head.append(tag);
  });
  return script;
}

const toHex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

/** Google puts the hash into its token, and Supabase compares it with the nonce: nobody can use an old token again. */
async function makeNonce() {
  const nonce = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nonce));
  return { nonce, hash: toHex(new Uint8Array(hash)) };
}

/** Google names the organisation of an account in "hd". A private Gmail address has none. */
export function isOurs(token: string): boolean {
  try {
    const body = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { hd } = JSON.parse(atob(body)) as { hd?: unknown };
    return hd === DOMAIN;
  } catch {
    return false;
  }
}

/** Google draws the button itself, in a frame of its own. */
export async function showGoogleButton(parent: HTMLElement, onToken: (token: string, nonce: string) => void) {
  const [google, { nonce, hash }] = await Promise.all([loadGoogle(), makeNonce()]);
  google.initialize({ client_id: CLIENT_ID, nonce: hash, hd: DOMAIN, callback: ({ credential }) => onToken(credential, nonce) });
  google.renderButton(parent, { type: "standard", theme: "outline", size: "large", shape: "pill", text: "continue_with", locale: "en", width: 300 });
}
