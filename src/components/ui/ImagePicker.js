"use client";
import { useRef } from "react";
import { LuImagePlus, LuUpload } from "react-icons/lu";
import Button from "./Button";
import Select from "./Select";
import Card from "./Card";

const MAX_SIDE = 700;

/* Shrinks an uploaded picture (keeps the browser's localStorage small) and returns a JPEG data URL. */
function toDataUrl(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read image")); };
    img.src = url;
  });
}

/**
 * Controlled image field: live preview + choose from a list + upload your own.
 * value: image URL / data URL.  options: [{ value, label }].  onChange(newValue).
 */
export default function ImagePicker({ label = "Image", value, onChange, options, onError }) {
  const fileRef = useRef(null);
  const known = options.some((o) => o.value === value);

  const upload = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;
    try { onChange(await toDataUrl(file)); } catch (err) { onError?.(err.message); }
  };

  return (
    <div className="mb-3">
      <div className="mb-1 text-[13px] font-semibold text-ink">{label}</div>
      <Card radius="xl" tone="muted" padding="none" className="flex gap-3 p-3">
        <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-photo">
          {value ? <img src={value} alt="Selected product" className="h-full w-full object-contain" /> : <LuImagePlus className="text-3xl text-slate-300" />}
        </div>
        <div className="min-w-0 flex-1">
          <Select size="sm" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Choose an image">
            {!known && <option value={value}>Uploaded image</option>}
            {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
          <div className="mt-2 flex items-center gap-2">
            <input ref={fileRef} type="file" accept="image/*" onChange={upload} className="hidden" />
            <Button type="button" variant="outline" size="sm" icon={LuUpload} onClick={() => fileRef.current.click()}>Upload your own</Button>
            <span className="text-xs text-mute">JPG or PNG</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
