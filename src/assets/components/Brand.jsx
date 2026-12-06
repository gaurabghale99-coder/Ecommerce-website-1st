import { Link } from "react-router-dom";

export default function Brand() {
  return (
    <Link
      to="/"
      aria-label="Digital Office System home"
      className="store-brand inline-flex min-w-0 shrink-0 items-center justify-center justify-self-start rounded-lg bg-surface p-1 lg:p-2"
    >
      <img
        src="/imgs/brand/dos-logo.png"
        alt="Digital Office System (DOS)"
        width="361"
        height="135"
        className="h-auto w-28 object-contain sm:w-36 lg:w-40"
      />
    </Link>
  );
}
