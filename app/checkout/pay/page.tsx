"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { CheckoutSteps } from "@/app/_components/checkout/CheckoutSteps";
import { OrderSummary } from "@/app/_components/checkout/OrderSummary";
import {
  isCnicLast6,
  isMobileAccount,
  readWalletPreview,
  saveWalletPreview,
  walletLabel,
  type WalletPreview,
} from "@/app/_components/checkout/walletPreview";

const fieldClass =
  "mt-1 w-full rounded-xl border border-gold/30 bg-background px-4 py-3 text-sm outline-none focus:border-gold";

export default function WalletAccountPage() {
  const router = useRouter();
  const [draft, setDraft] = useState<WalletPreview | null>(null);
  const [mobile, setMobile] = useState("");
  const [accountName, setAccountName] = useState("");
  const [cnicLast6, setCnicLast6] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const next = readWalletPreview();
    if (!next) {
      router.replace("/checkout");
      return;
    }
    setDraft(next);
    setMobile(next.mobile);
    setAccountName(next.accountName);
    setCnicLast6(next.cnicLast6);
  }, [router]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!draft) {
      return;
    }
    const account = mobile.trim();
    const holder = accountName.trim();
    const cnic = cnicLast6.trim();
    if (!isMobileAccount(account)) {
      setError("Enter an 11-digit mobile account, starting with 03.");
      return;
    }
    if (holder.length < 2) {
      setError("Enter the name on the mobile account.");
      return;
    }
    if (draft.method === "jazzcash" && !isCnicLast6(cnic)) {
      setError("JazzCash needs the last 6 digits of the account CNIC.");
      return;
    }
    saveWalletPreview({
      ...draft,
      mobile: account,
      accountName: holder,
      cnicLast6: draft.method === "jazzcash" ? cnic : "",
    });
    router.push("/checkout/pay/verify");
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
      <Link href="/checkout" className="text-sm text-ink-soft hover:text-jewel">
        ← Back to details
      </Link>
      <p className="mt-6 text-xs uppercase tracking-[0.28em] text-gold">
        {label}
      </p>
      <h1 className="mt-3 font-serif text-4xl text-jewel">Mobile account</h1>
      <p className="mt-2 max-w-xl text-sm text-ink-soft">
        Pay {label} from the mobile account linked to this number. Nothing is
        sent yet.
      </p>
      <CheckoutSteps current={2} />

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm">
            {label} mobile number
            <input
              className={fieldClass}
              inputMode="numeric"
              autoComplete="tel"
              placeholder="03XXXXXXXXX"
              value={mobile}
              onChange={(event) => setMobile(event.target.value)}
              required
            />
          </label>
          <label className="block text-sm">
            Account holder name
            <input
              className={fieldClass}
              autoComplete="name"
              value={accountName}
              onChange={(event) => setAccountName(event.target.value)}
              required
            />
          </label>
          {draft.method === "jazzcash" ? (
            <label className="block text-sm">
              Last 6 digits of CNIC
              <input
                className={fieldClass}
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={cnicLast6}
                onChange={(event) => setCnicLast6(event.target.value)}
                required
              />
            </label>
          ) : null}
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <button
            type="submit"
            className="rounded-full bg-jewel px-6 py-3 text-sm text-[#f7f1e8]"
          >
            Send payment code
          </button>
        </form>
        <OrderSummary items={draft.items} subtotal={draft.subtotal} />
      </div>
    </main>
  );
}
