"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { CheckoutSteps } from "@/app/_components/checkout/CheckoutSteps";
import { OrderSummary } from "@/app/_components/checkout/OrderSummary";
import {
  maskMobile,
  readWalletPreview,
  walletLabel,
  type WalletPreview,
} from "@/app/_components/checkout/walletPreview";
import { formatPrice } from "@/lib/currency";

export default function WalletDonePage() {
  const router = useRouter();
  const [draft, setDraft] = useState<WalletPreview | null>(null);

  useEffect(() => {
    const next = readWalletPreview();
    if (!next?.mobile) {
      router.replace(next ? "/checkout/pay" : "/checkout");
      return;
    }
    setDraft(next);
  }, [router]);

  if (!draft) {
    return (
      <main className="flex flex-1 items-center justify-center text-ink-soft">
        Preparing payment…
      </main>
    );
  }

  const label = walletLabel(draft.method);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12">
      <p className="text-xs uppercase tracking-[0.28em] text-gold">Preview</p>
      <h1 className="mt-3 font-serif text-4xl text-jewel">Payment received</h1>
      <p className="mt-2 max-w-xl text-sm leading-7 text-ink-soft">
        {draft.customer.name}, this is how a completed {label} payment will
        look. No money was taken and no order was placed. Your bag is still
        there.
      </p>
      <CheckoutSteps current={4} />

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-gold/25 bg-card p-6">
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-[10px] uppercase tracking-[0.18em] text-gold">
                Method
              </dt>
              <dd className="mt-1 text-jewel">{label} mobile account</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.18em] text-gold">
                Account
              </dt>
              <dd className="mt-1 text-jewel">
                {draft.accountName} · {maskMobile(draft.mobile)}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.18em] text-gold">
                Deliver to
              </dt>
              <dd className="mt-1 text-jewel">
                {draft.customer.name}
                <br />
                {draft.customer.phone}
                <br />
                {draft.customer.address}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.18em] text-gold">
                Amount
              </dt>
              <dd className="mt-1 font-serif text-3xl text-jewel">
                {formatPrice(draft.subtotal)}
              </dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/cart"
              className="rounded-full bg-jewel px-6 py-3 text-sm text-[#f7f1e8]"
            >
              Back to cart
            </Link>
            <Link
              href="/checkout"
              className="rounded-full border border-gold/40 px-6 py-3 text-sm text-jewel hover:bg-gold/10"
            >
              Try another method
            </Link>
          </div>
        </div>
        <OrderSummary items={draft.items} subtotal={draft.subtotal} />
      </div>
    </main>
  );
}
