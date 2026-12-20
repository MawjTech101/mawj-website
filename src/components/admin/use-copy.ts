import { useCallback, useEffect, useState } from "react";

const SHOWN_MS = 2500;

/** Copies a text, and knows for a moment that it did. */
export function useCopy() {
  const [copied, setCopied] = useState<string>();

  useEffect(() => {
    if (copied === undefined) return;
    const timer = setTimeout(() => setCopied(undefined), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = useCallback(async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      return true;
    } catch {
      return false;
    }
  }, []);

  return { copied, copy };
}
