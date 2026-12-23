import Image from "next/image";
import type { CSSProperties } from "react";

interface Piece {
  file: string;
  width: number;
  height: number;
}

/**
 * What an app says about the thing that stands in the sea: pieces of its screen, around the plant or the pan. Where they
 * stand is in src/styles/pieces.css.
 */
const PIECES = {
  name: [
    { file: "plantai/piece-tag", width: 210, height: 108 },
    { file: "plantai/piece-matches", width: 750, height: 400 },
  ],
  water: [
    { file: "plantai/piece-reminder", width: 896, height: 210 },
    { file: "plantai/piece-tasks", width: 750, height: 328 },
  ],
  diagnose: [
    { file: "plantai/piece-tag-72", width: 210, height: 108 },
    { file: "plantai/piece-steps", width: 750, height: 496 },
  ],
  ask: [
    { file: "plantai/piece-question", width: 556, height: 96 },
    { file: "plantai/piece-answer", width: 824, height: 376 },
  ],
  breakfast: [{ file: "native/piece-breakfast", width: 810, height: 279 }],
  log: [{ file: "native/piece-log", width: 810, height: 171 }],
} satisfies Record<string, Piece[]>;

export type PiecesName = keyof typeof PIECES;

interface PiecesProps {
  name: PiecesName;
  /** Says in one sentence what the whole picture shows, the sea included. */
  alt: string;
  eager?: boolean;
  style?: CSSProperties;
}

export function Pieces({ name, alt, eager, style }: PiecesProps) {
  return (
    <div className={`pieces pieces-${name}`} role="img" aria-label={alt} style={style}>
      {PIECES[name].map(({ file, width, height }) => (
        <Image key={file} src={`/${file}.webp`} alt="" width={width} height={height} sizes="(max-width: 760px) 70vw, 400px" loading={eager ? "eager" : "lazy"} />
      ))}
    </div>
  );
}
