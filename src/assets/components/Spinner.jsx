import { LoaderCircle } from "lucide-react";

export default function Spinner({ size = 20, label, className = "" }) {
  return (
    <span role={label ? "status" : undefined} className={`inline-flex shrink-0 items-center justify-center ${className}`}>
      <LoaderCircle size={size} strokeWidth={2} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}
