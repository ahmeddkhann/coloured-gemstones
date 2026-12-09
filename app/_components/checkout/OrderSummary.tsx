import Image from "next/image";

import { formatPrice } from "@/lib/currency";

type Item = {
  name: string;
  quantity: number;
  price: number;
  image: string;
};

export function OrderSummary({
  items,
  subtotal,
}: {
  items: Item[];
  subtotal: number;
}) {
  return (
    <aside className="h-fit rounded-2xl border border-gold/25 bg-card p-5">
      <h2 className="font-serif text-2xl text-jewel">Order summary</h2>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={`${item.name}-${item.price}`} className="flex gap-3 text-sm">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-background">
              {item.image ? (
                <Image
                  src={item.image}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="56px"
                />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-jewel">{item.name}</p>
              <p className="text-ink-soft">
                Qty {item.quantity} · {formatPrice(item.price)}
              </p>
            </div>
            <p className="shrink-0 text-jewel">
              {formatPrice(item.price * item.quantity)}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-5 border-t border-gold/20 pt-4 text-lg text-jewel">
        Total{" "}
        <span className="font-serif text-2xl">{formatPrice(subtotal)}</span>
      </p>
    </aside>
  );
}
