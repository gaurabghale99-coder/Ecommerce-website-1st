import { useContext } from "react";
import { Link } from "react-router-dom";
import { LogOut, ShoppingBag, UserRound } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

export default function MyAccount() {
  const { user, logout } = useContext(AuthContext);
  return (
    <div className="page-shell section-space">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow mb-3">Your space</p>
        <h1 className="section-title">My account.</h1>
        <div className="panel mt-8 p-6 sm:p-10">
          <span className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-notice text-secondary">
            <UserRound size={28} strokeWidth={1.5} aria-hidden="true" />
          </span>
          <h2 className="text-xl font-bold break-words">
            Welcome, {user.fullName}.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-muted">
            Your next upgrade starts here. Explore the collection or contact our
            team on WhatsApp for help with a purchase.
          </p>
          <dl className="mt-6 grid min-w-0 gap-5 rounded-xl border border-line p-4 text-sm sm:grid-cols-2 sm:p-5">
            <div className="min-w-0">
              <dt className="text-muted">Full name</dt>
              <dd className="mt-1 font-semibold break-words">{user.fullName}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-muted">Email address</dt>
              <dd className="mt-1 font-semibold break-all">{user.email}</dd>
            </div>
            <div>
              <dt className="text-muted">Member since</dt>
              <dd className="mt-1 font-semibold">
                {new Intl.DateTimeFormat("en-US", {
                  dateStyle: "medium",
                }).format(new Date(user.createdAt))}
              </dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/#products" className="btn-primary">
              <ShoppingBag size={17} aria-hidden="true" />
              Explore products
            </Link>
            <button type="button" onClick={logout} className="btn-secondary">
              <LogOut size={17} aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
