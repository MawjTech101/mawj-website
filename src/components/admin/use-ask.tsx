"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";

export interface Question {
  title: string;
  text: string;
  /** Something else to decide at the same time, off at first. */
  option?: { label: string; note: string };
  confirm: string;
  cancel: string;
  /** Runs while the question is open. Returns what went wrong, or null. It gets whether the option was chosen. */
  onConfirm?: (isChosen: boolean) => Promise<string | null>;
}

interface Asked extends Question {
  answer: (isDone: boolean) => void;
}

/** Asks before something that cannot be undone. The answer is true when it is done. */
export function useAsk(): [ask: (question: Question) => Promise<boolean>, dialog: ReactNode] {
  const [asked, setAsked] = useState<Asked>();
  const ask = useCallback(
    (question: Question) =>
      new Promise<boolean>((resolve) => {
        const answer = (isDone: boolean) => {
          setAsked(undefined);
          resolve(isDone);
        };
        setAsked({ ...question, answer });
      }),
    [],
  );
  return [ask, asked && <AskDialog {...asked} />];
}

function AskDialog({ title, text, option, confirm, cancel, onConfirm, answer }: Asked) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [isChosen, setIsChosen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => dialog.current?.showModal(), []);

  const go = async () => {
    if (isBusy) return;
    setIsBusy(true);
    setProblem(null);
    const wrong = (await onConfirm?.(isChosen)) ?? null;
    setIsBusy(false);
    if (wrong === null) answer(true);
    else setProblem(wrong);
  };

  return (
    <dialog
      ref={dialog}
      className="ad-dialog"
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault();
        if (!isBusy) answer(false);
      }}
    >
      <h2 id={id}>{title}</h2>
      <p>{text}</p>
      {option && (
        <label className="ad-option">
          <input type="checkbox" checked={isChosen} onChange={(event) => setIsChosen(event.target.checked)} />
          <span>
            {option.label}
            <small>{option.note}</small>
          </span>
        </label>
      )}
      <p className="ad-problem" role="alert">
        {problem}
      </p>
      <div className="ad-dialog-tools">
        <button type="button" className="ad-quiet" autoFocus onClick={() => answer(false)}>
          {cancel}
        </button>
        <button type="button" className="button ad-danger" aria-disabled={isBusy || undefined} onClick={go}>
          {confirm}
        </button>
      </div>
    </dialog>
  );
}
