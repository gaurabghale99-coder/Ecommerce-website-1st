import { ArrowRight, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

export default function EmptyState({
  title = "Your next upgrade is waiting.",
  description = "Your cart is empty. Explore the collection and find something for your setup.",
  action = "Explore products",
  to = "/#products",
}) {
  return (
    <div className="panel mx-auto flex w-full max-w-2xl flex-col items-center px-6 py-16 text-center sm:py-20">
      <span className="mb-6 flex size-20 items-center justify-center rounded-full bg-notice text-secondary">
        <ShoppingBag size={32} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <h1 className="section-title">{title}</h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-muted">
        {description}
      </p>
      <Link to={to} className="btn-primary mt-8">
        {action}
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </div>
  );
}
