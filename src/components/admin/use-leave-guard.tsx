"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useAsk, type Question } from "./use-ask";

/** Whatever leads away from the page: links that open here, and buttons such as "Sign out". */
const WAYS_OUT = 'a[href]:not([target="_blank"], [href^="#"]), [data-leaves]';

/**
 * Asks before the page is left while `isOn`. Closing the tab, links and the back button of the browser all count. Gives
 * back the question to draw.
 */
export function useLeaveGuard(isOn: boolean, question: Omit<Question, "onConfirm">): ReactNode {
  const [ask, dialog] = useAsk();
  const words = useRef(question);
  useEffect(() => {
    words.current = question;
  });

  useEffect(() => {
    if (!isOn) return;
    const stopper = new AbortController();
    const { signal } = stopper;
    let isAsking = false;
    const mayLeave = async () => {
      if (isAsking) return false;
      isAsking = true;
      const isLeaving = await ask(words.current);
      isAsking = false;
      if (isLeaving) stopper.abort();
      return isLeaving;
    };

    window.addEventListener("beforeunload", (event) => event.preventDefault(), { signal });
    // Before React hears of the click.
    window.addEventListener(
      "click",
      (event) => {
        const way = (event.target as Element).closest<HTMLElement>(WAYS_OUT);
        if (!way || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        event.stopPropagation();
        void mayLeave().then((isLeaving) => isLeaving && way.click());
      },
      { capture: true, signal },
    );
    // The same page once more in the history: going back leads to it, and the question has time.
    window.history.pushState(window.history.state, "", window.location.href);
    window.addEventListener(
      "popstate",
      () => {
        void mayLeave().then((isLeaving) => {
          if (isLeaving) window.history.back();
          else window.history.pushState(window.history.state, "", window.location.href);
        });
      },
      { signal },
    );
    return () => stopper.abort();
  }, [isOn, ask]);

  return dialog;
}
