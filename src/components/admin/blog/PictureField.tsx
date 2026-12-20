"use client";

import Image from "next/image";
import { useState, type ChangeEvent } from "react";
import { pictureAddress, type PostText } from "@/lib/blog";
import { makeSmaller } from "@/lib/dashboard/picture";
import type { Objection } from "@/lib/dashboard/posts";
import { uploadPicture } from "@/lib/dashboard/posts-api";

/** Pictures of the website that work above a post, and what they show. */
const OURS: { picture: string; alt: string }[] = [
  { picture: "/plantai/leaf-2000.webp", alt: "Striped leaves of a peacock plant" },
  { picture: "/plantai/photo-lily.webp", alt: "A peace lily in an old pot" },
  { picture: "/plantai/photo-zz.webp", alt: "A ZZ plant in a pot" },
  { picture: "/plantai/photo-sick-leaf.webp", alt: "A yellow leaf with green veins" },
  { picture: "/native/plate-shakshuka.webp", alt: "A pan of shakshuka" },
  { picture: "/native/plate-soup.webp", alt: "A bowl of lentil soup" },
  { picture: "/native/plate-quinoa.webp", alt: "A plate of quinoa" },
  { picture: "/native/plate-bulgur.webp", alt: "A plate of bulgur" },
];

const UNREADABLE = "This file cannot be read as a picture. Take a JPG, PNG or WebP.";
const NOT_SENT = "The picture did not arrive. Check your connection and try again.";

interface PictureFieldProps {
  text: PostText;
  onChange: (next: Partial<PostText>) => void;
  objectionAt: (field: keyof PostText) => Objection | null;
}

/** The picture above the post: a new one, made smaller before it is sent, or one that the website has already. */
export function PictureField({ text, onChange, objectionAt }: PictureFieldProps) {
  const [state, setState] = useState<"sending" | typeof UNREADABLE | typeof NOT_SENT>();
  const [isChoosing, setIsChoosing] = useState(false);

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file || state === "sending") return;
    setState("sending");
    const smaller = await makeSmaller(file);
    const picture = smaller && (await uploadPicture(smaller));
    // The same file can be chosen again after it failed.
    input.value = "";
    setState(!smaller ? UNREADABLE : !picture ? NOT_SENT : undefined);
    if (picture) {
      setIsChoosing(false);
      // What stood there was about the picture before.
      onChange({ picture, picture_alt: "" });
    }
  };

  const take = ({ picture, alt }: (typeof OURS)[number]) => {
    setIsChoosing(false);
    setState(undefined);
    if (picture !== text.picture) onChange({ picture, picture_alt: text.lang === "en" ? alt : "" });
  };

  const problem = state === undefined ? objectionAt("picture")?.text : state === "sending" ? undefined : state;

  return (
    <div className="ad-field ad-picture">
      <p className="ad-label" id="picture-label">
        Picture
      </p>
      {text.picture && (
        <Image key={text.picture} src={pictureAddress(text.picture)} alt={text.picture_alt} width={960} height={640} sizes="(max-width: 1100px) 100vw, 640px" />
      )}
      <div className="ad-picture-tools">
        <label className="ad-quiet">
          {state === "sending" ? "One moment" : text.picture ? "Upload another one" : "Upload a picture"}
          <input id="post-picture" type="file" accept="image/*" aria-describedby="picture-problem" onChange={upload} />
        </label>
        <button type="button" className="ad-quiet" aria-expanded={isChoosing} onClick={() => setIsChoosing((value) => !value)}>
          Take one of ours
        </button>
      </div>
      <p id="picture-problem" className="ad-problem" role="alert">
        {problem}
      </p>
      {isChoosing && (
        <ul className="ad-ours">
          {OURS.map((one) => (
            <li key={one.picture}>
              <button type="button" aria-pressed={one.picture === text.picture} onClick={() => take(one)}>
                <Image src={one.picture} alt={one.alt} width={240} height={160} sizes="160px" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {text.picture && (
        <>
          <label htmlFor="post-picture_alt" className="ad-small-label">
            What it shows, in a few words
          </label>
          <input
            id="post-picture_alt"
            type="text"
            dir="auto"
            value={text.picture_alt}
            aria-invalid={objectionAt("picture_alt") ? true : undefined}
            aria-describedby="picture_alt-problem"
            onChange={(event) => onChange({ picture_alt: event.target.value })}
          />
          <p id="picture_alt-problem" className="ad-problem" role="alert">
            {objectionAt("picture_alt")?.text}
          </p>
        </>
      )}
    </div>
  );
}
