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

const fieldClass =
  "mt-1 w-full rounded-xl border border-gold/30 bg-background px-4 py-3 text-center font-serif text-2xl tracking-[0.4em] outline-none focus:border-gold";

export default function WalletVerifyPage() {
  const router = useRouter();
  const [draft, setDraft] = useState<WalletPreview | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [wait, setWait] = useState(0);

  useEffect(() => {
    const next = readWalletPreview();
    if (!next?.mobile) {
      router.replace(next ? "/checkout/pay" : "/checkout");
      return;
    }
    setDraft(next);
  }, [router]);

  useEffect(() => {
    if (wait <= 0) {
      return;
    }
    const timer = window.setTimeout(() => setWait((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code.");
      return;
    }
    router.push("/checkout/pay/done");
  }

  function resend() {
    if (!draft || wait > 0) {
      return;
    }
    setError("");
    setInfo(`Another code is ready for ${maskMobile(draft.mobile)}.`);
    setWait(30);
  }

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
      <Link
        href="/checkout/pay"
        className="text-sm text-ink-soft hover:text-jewel"
      >
        ← Back to account
      </Link>
      <p className="mt-6 text-xs uppercase tracking-[0.28em] text-gold">
        {label}
      </p>
      <h1 className="mt-3 font-serif text-4xl text-jewel">Enter the code</h1>
      <p className="mt-2 max-w-xl text-sm text-ink-soft">
        {label} would text a 6-digit code to {maskMobile(draft.mobile)}. Any
        6 digits continue this preview.
      </p>
      <CheckoutSteps current={3} />

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm">
            Payment code
            <input
              className={fieldClass}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              required
            />
          </label>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          {info ? <p className="text-sm text-ink-soft">{info}</p> : null}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              className="rounded-full bg-jewel px-6 py-3 text-sm text-[#f7f1e8]"
            >
              Confirm payment
            </button>
            <button
              type="button"
              onClick={resend}
              disabled={wait > 0}
              className="text-sm text-jewel underline disabled:no-underline disabled:opacity-60"
            >
              {wait > 0 ? `Resend in ${wait}s` : "Resend code"}
            </button>
          </div>
        </form>
        <OrderSummary items={draft.items} subtotal={draft.subtotal} />
      </div>
    </main>
  );
}
