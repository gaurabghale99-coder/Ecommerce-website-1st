import { Link, useLocation } from "react-router-dom";
import { LockKeyhole } from "lucide-react";

export default function SignInPrompt({ returnTo, children }) {
  const location = useLocation();
  const state = {
    returnTo: returnTo || `${location.pathname}${location.search}${location.hash}`,
  };
  return (
    <div className="flex items-start gap-3 rounded-xl border border-notice-line bg-notice p-4 text-sm leading-6 text-notice-ink">
      <LockKeyhole size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <p>{children || "Sign in to add items to your cart and continue to checkout."}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-5">
          <Link to="/signin" state={state} className="text-link">Sign in</Link>
          <Link to="/signup" state={state} className="text-link">Create account</Link>
        </div>
      </div>
    </div>
  );
}
