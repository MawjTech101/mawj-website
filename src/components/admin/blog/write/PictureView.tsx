"use client";

import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react";
import { pictureAddress } from "@/lib/blog";

/** A picture in the text while writing: as on the website, with its caption, its description and its width. */
export function PictureView({ node, updateAttributes, deleteNode, selected }: ReactNodeViewProps) {
  const { src, alt, caption, width, height, wide } = node.attrs as {
    src: string;
    alt: string;
    caption: string;
    width: number;
    height: number;
    wide: boolean;
  };
  const isMissing = alt.trim() === "";

  return (
    <NodeViewWrapper as="figure" className="bl-figure ad-figure" data-wide={wide || undefined} data-selected={selected || undefined}>
      {/* A picture of the bucket, shown as it is. The website shows it through next/image. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pictureAddress(src)} alt={alt} width={width} height={height} draggable={false} data-drag-handle="" />
      <div className="ad-figure-tools" contentEditable={false}>
        <button type="button" aria-pressed={!wide} onClick={() => updateAttributes({ wide: false })}>
          Text width
        </button>
        <button type="button" aria-pressed={wide} onClick={() => updateAttributes({ wide: true })}>
          Full width
        </button>
        <button type="button" className="ad-figure-away" onClick={deleteNode}>
          Remove
        </button>
      </div>
      <input
        className="ad-caption"
        type="text"
        dir="auto"
        placeholder="A caption, if you want one"
        aria-label="Caption"
        value={caption}
        onChange={(event) => updateAttributes({ caption: event.target.value })}
      />
      <label className="ad-alt" data-missing={isMissing || undefined}>
        <span>What it shows</span>
        <input type="text" dir="auto" value={alt} onChange={(event) => updateAttributes({ alt: event.target.value })} />
      </label>
    </NodeViewWrapper>
  );
}
