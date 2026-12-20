import Image from "next/image";
import type { CSSProperties } from "react";

export type SceneName = "name" | "water" | "remind" | "diagnose" | "ask";

interface Piece {
  file: string;
  className: string;
  width: number;
  height: number;
}

/**
 * What Plant AI does, put together from pieces of the app: a photo of a plant and what the screen says about it. The
 * pieces are cut from its own store pictures. Positions are in src/styles/scene.css.
 */
const SCENES: Record<SceneName, Piece[]> = {
  name: [
    { file: "leaf-2000", className: "sc-photo", width: 2000, height: 1739 },
    { file: "piece-tag", className: "sc-tag", width: 210, height: 108 },
    { file: "piece-matches", className: "sc-one", width: 750, height: 400 },
  ],
  water: [
    { file: "photo-lily", className: "sc-photo", width: 1100, height: 1467 },
    { file: "piece-done", className: "sc-strip", width: 750, height: 164 },
    { file: "piece-tasks", className: "sc-one", width: 750, height: 328 },
    { file: "piece-reminder", className: "sc-two", width: 896, height: 210 },
  ],
  remind: [
    { file: "photo-zz", className: "sc-photo", width: 1100, height: 1467 },
    { file: "piece-reminder", className: "sc-one", width: 896, height: 210 },
  ],
  diagnose: [
    { file: "photo-sick-leaf", className: "sc-photo", width: 1100, height: 733 },
    { file: "piece-tag-72", className: "sc-tag", width: 210, height: 108 },
    { file: "piece-steps", className: "sc-one", width: 750, height: 496 },
  ],
  ask: [
    { file: "photo-lily", className: "sc-photo", width: 1100, height: 1467 },
    { file: "piece-question", className: "sc-one", width: 556, height: 96 },
    { file: "piece-answer", className: "sc-two", width: 824, height: 376 },
  ],
};

interface SceneProps {
  name: SceneName;
  /** Says in one sentence what the whole scene shows. */
  alt: string;
  sizes: string;
  eager?: boolean;
  style?: CSSProperties;
}

export function Scene({ name, alt, sizes, eager, style }: SceneProps) {
  return (
    <div className={`scene scene-${name}`} role="img" aria-label={alt} style={style}>
      {SCENES[name].map((piece) => (
        <Image
          key={piece.file}
          className={piece.className}
          src={`/plantai/${piece.file}.webp`}
          alt=""
          width={piece.width}
          height={piece.height}
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
        />
      ))}
    </div>
  );
}
