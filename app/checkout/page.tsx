"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useCart } from "@/app/_components/cart/CartProvider";
import { CheckoutSteps } from "@/app/_components/checkout/CheckoutSteps";
import { OrderSummary } from "@/app/_components/checkout/OrderSummary";
import {
  isWalletMethod,
  saveWalletPreview,
  walletLabel,
  type WalletMethod,
} from "@/app/_components/checkout/walletPreview";

const fieldClass =
  "mt-1 w-full rounded-xl border border-gold/30 bg-background px-4 py-3 text-sm outline-none focus:border-gold";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, ready, subtotal, itemCount } = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [method, setMethod] = useState<"cod" | WalletMethod>("cod");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (ready && itemCount === 0) {
      router.replace("/cart");
    }
  }, [ready, itemCount, router]);

  useEffect(() => {
    let cancelled = false;

    async function prefill() {
      try {
        const response = await fetch("/api/customer-auth/me");
        const payload = (await response.json()) as {
          ok: boolean;
          data?: {
            name?: string;
            email?: string;
            phone?: string;
            address?: string;
          };
        };
        if (cancelled || !response.ok || !payload.ok || !payload.data) {
          return;
        }
        setName((current) => current || payload.data?.name || "");
        setEmail((current) => current || payload.data?.email || "");
        setPhone((current) => current || payload.data?.phone || "");
        setAddress((current) => current || payload.data?.address || "");
      } catch {
        // Guest checkout stays available.
      }
    }

    void prefill();
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (isWalletMethod(method)) {
      saveWalletPreview({
        method,
        customer: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          notes: notes.trim(),
        },
        mobile: "",
        accountName: "",
        cnicLast6: "",
        items: items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          image: item.image,
        })),
        subtotal,
      });
      router.push("/checkout/pay");
      return;
    }

    setPending(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            address: address.trim(),
            notes: notes.trim() || undefined,
          },
          items: items.map((item) => ({
            gemstoneId: item.gemstoneId,
            quantity: item.quantity,
          })),
        }),
      });
      const payload = (await response.json()) as {
        ok: boolean;
        error?: string;
        data?: { orderNumber: string };
      };

      if (!response.ok || !payload.ok || !payload.data?.orderNumber) {
        setError(payload.error ?? "Could not place the order.");
        return;
      }

      router.push(
        `/order/success?order=${encodeURIComponent(payload.data.orderNumber)}`,
      );
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (!ready || itemCount === 0) {
    return (
      <main className="flex flex-1 items-center justify-center text-ink-soft">
        Preparing checkout…
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12">
      <Link href="/cart" className="text-sm text-ink-soft hover:text-jewel">
        ← Back to cart
      </Link>
      <p className="mt-6 text-xs uppercase tracking-[0.28em] text-gold">
        Checkout
      </p>
      <h1 className="mt-3 font-serif text-4xl text-jewel">Place your order</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Cash on delivery places a real order. EasyPaisa and JazzCash are a
        preview only.
      </p>
      {isWalletMethod(method) ? <CheckoutSteps current={1} /> : null}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm">
            Full name
            <input
              className={fieldClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          </label>
          <label className="block text-sm">
            Email
            <input
              type="email"
              className={fieldClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </label>
          <label className="block text-sm">
            Phone
            <input
              type="tel"
              className={fieldClass}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              autoComplete="tel"
            />
          </label>
          <label className="block text-sm">
            Delivery address
            <textarea
              className={`${fieldClass} min-h-24`}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              autoComplete="street-address"
            />
          </label>
          <label className="block text-sm">
            Notes (optional)
            <textarea
              className={`${fieldClass} min-h-20`}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>

          <fieldset>
            <legend className="text-sm">Payment</legend>
            <div className="mt-2 grid gap-2">
              {(
                [
                  ["cod", "Cash on delivery", "Pay when the stone arrives."],
                  [
                    "easypaisa",
                    "EasyPaisa",
                    "Pay from an EasyPaisa mobile account.",
                  ],
                  ["jazzcash", "JazzCash", "Pay from a JazzCash mobile account."],
                ] as const
              ).map(([id, title, detail]) => (
                <label
                  key={id}
                  className={`flex cursor-pointer gap-3 rounded-xl border px-4 py-3 ${
                    method === id
                      ? "border-jewel bg-jewel/5"
                      : "border-gold/25"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    className="mt-1 accent-[#0f3d2e]"
                    checked={method === id}
                    onChange={() => setMethod(id)}
                  />
                  <span>
                    <span className="block text-sm text-jewel">{title}</span>
                    <span className="mt-0.5 block text-xs text-ink-soft">
                      {detail}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {error ? <p className="text-sm text-red-700">{error}</p> : null}

          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-jewel px-6 py-3 text-sm text-[#f7f1e8] disabled:opacity-60"
          >
            {pending
              ? "Placing order…"
              : isWalletMethod(method)
                ? `Continue with ${walletLabel(method)}`
                : "Place order"}
          </button>
        </form>

        <OrderSummary
          items={items.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            image: item.image,
          }))}
          subtotal={subtotal}
        />
      </div>
    </main>
  );
}
