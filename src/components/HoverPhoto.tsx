import { useState } from "react";
import { illustration } from "../data/assets";

export function HoverPhoto({ photo, className, lazy = false }: {
  photo: string;
  className: string;
  lazy?: boolean;
}) {
  const [preview, setPreview] = useState(false);
  return (
    <div className={className}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch" && window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches)
            setPreview(true);
        }}
        onPointerLeave={() => setPreview(false)}
        onPointerCancel={() => setPreview(false)}
      >
        <img src={illustration(photo)} alt="" loading={lazy ? "lazy" : "eager"} />
        {preview && (
          <video src={`/media/${photo}-loop.mp4`} poster={illustration(photo)}
            autoPlay muted loop playsInline aria-hidden="true" />
        )}
      </div>
  );
}
