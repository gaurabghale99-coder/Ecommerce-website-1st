import { Minus, Plus } from "lucide-react";

export default function QuantityControl({
  quantity,
  onDecrease,
  onIncrease,
  name = "product",
}) {
  return (
    <div
      className="quantity-control"
      role="group"
      aria-label={`Quantity for ${name}`}
    >
      <button
        type="button"
        onClick={onDecrease}
        disabled={quantity <= 1}
        aria-label={`Decrease quantity for ${name}`}
      >
        <Minus size={16} aria-hidden="true" />
      </button>
      <output aria-label="Quantity" aria-live="polite">
        {quantity}
      </output>
      <button
        type="button"
        onClick={onIncrease}
        aria-label={`Increase quantity for ${name}`}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
