import { useCallback, useState } from "react";
import { ImageOff } from "lucide-react";
import Spinner from "./Spinner";

function ImageWithStatus({ alt = "", className = "", ...props }) {
  const [status, setStatus] = useState("loading");
  const checkCachedImage = useCallback((image) => {
    if (image?.complete) {
      setStatus(image.naturalWidth > 0 ? "loaded" : "error");
    }
  }, []);

  return (
    <>
      <img
        {...props}
        ref={checkCachedImage}
        alt={alt}
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
        className={`${className} ${status === "loaded" ? "opacity-100" : "opacity-0"}`}
      />
      {status === "loading" && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-[inherit] bg-canvas text-secondary">
          <Spinner size={28} label="Loading product image" />
        </span>
      )}
      {status === "error" && (
        <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-[inherit] bg-canvas p-4 text-center text-muted">
          <ImageOff size={28} strokeWidth={1.5} aria-hidden="true" />
          <span className="text-xs">Image unavailable</span>
        </span>
      )}
    </>
  );
}

export default function LoadingImage(props) {
  return <ImageWithStatus key={props.src} {...props} />;
}
