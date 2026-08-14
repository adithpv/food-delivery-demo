interface Props {
  name: string;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
}

export function QuantityControl({
  name,
  quantity,
  onDecrease,
  onIncrease,
}: Props) {
  return (
    <div
      className="flex items-center rounded-full border border-ink/15 bg-white p-1"
      aria-label={`${name} quantity`}
    >
      <button
        className="quantity-button"
        onClick={onDecrease}
        aria-label={`Decrease ${name} quantity`}
      >
        −
      </button>
      <span className="w-8 text-center text-sm font-bold" aria-live="polite">
        {quantity}
      </span>
      <button
        className="quantity-button"
        onClick={onIncrease}
        disabled={quantity >= 20}
        aria-label={`Increase ${name} quantity`}
      >
        +
      </button>
    </div>
  );
}
