"use client";

import { useEffect, useRef, type ComponentProps } from "react";

/** For browsers in which a field cannot grow by itself (field-sizing). */
function grow(area: HTMLTextAreaElement): void {
  if (CSS.supports("field-sizing", "content")) return;
  area.style.height = "auto";
  area.style.height = `${area.scrollHeight + area.offsetHeight - area.clientHeight}px`;
}

type GrowingTextProps = Omit<ComponentProps<"textarea">, "value" | "ref"> & {
  value: string;
  /** For somebody who has to work with the field itself. */
  onField?: (area: HTMLTextAreaElement | null) => void;
};

/** A field as high as its text. */
export function GrowingText({ value, onField, ...rest }: GrowingTextProps) {
  const field = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => {
    if (field.current) grow(field.current);
  }, [value]);
  return (
    <textarea
      ref={(area) => {
        field.current = area;
        onField?.(area);
      }}
      value={value}
      {...rest}
    />
  );
}
