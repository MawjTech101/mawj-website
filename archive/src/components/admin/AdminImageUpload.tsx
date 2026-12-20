"use client";

import { useRef, useState } from "react";
import { uploadFile } from "@/lib/admin-helpers";

interface AdminImageUploadProps {
  /** Current image URL (if any) */
  value: string;
  /** Storage folder path, e.g. "blogs/abc-123" */
  folder: string;
  /** Called with the public URL after a successful upload */
  onChange: (url: string) => void;
  label?: string;
}

export function AdminImageUpload({
  value,
  folder,
  onChange,
  label = "Featured Image",
}: AdminImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("Only image files are allowed.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5 MB.");
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `${folder}/featured.${ext}`;
      const publicUrl = await uploadFile(path, file);
      onChange(publicUrl);
    } catch (err) {
      setError(String(err));
    }
    setUploading(false);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div>
      <label className="block text-sm font-medium text-mawj-text-secondary mb-1.5">
        {label}
      </label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center gap-2 w-full min-h-[160px] rounded-lg border-2 border-dashed cursor-pointer transition-colors ${
          dragOver
            ? "border-mawj-purple bg-mawj-purple/10"
            : "border-mawj-dark-border hover:border-mawj-purple/50"
        }`}
      >
        {value ? (
          <img
            src={value}
            alt="Preview"
            className="max-h-40 rounded-md object-contain"
          />
        ) : (
          <>
            <svg
              className="w-8 h-8 text-mawj-text-secondary"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
              />
            </svg>
            <p className="text-sm text-mawj-text-secondary">
              Drop an image here or click to browse
            </p>
          </>
        )}

        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
            <span className="text-sm text-white animate-pulse">
              Uploading...
            </span>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onFileChange}
        />
      </div>

      {error && (
        <p className="mt-1 text-xs text-red-400">{error}</p>
      )}

      {value && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChange("");
          }}
          className="mt-2 text-xs text-red-400 hover:text-red-300 transition-colors cursor-pointer"
        >
          Remove image
        </button>
      )}
    </div>
  );
}
