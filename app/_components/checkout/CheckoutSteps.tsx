const STEPS = ["Details", "Account", "Code", "Done"] as const;

export function CheckoutSteps({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <ol className="mt-6 flex flex-wrap gap-2 text-xs">
      {STEPS.map((label, index) => {
        const number = index + 1;
        const active = number === current;
        const done = number < current;
        return (
          <li
            key={label}
            className={`rounded-full border px-3 py-1 ${
              active
                ? "border-jewel bg-jewel text-[#f7f1e8]"
                : done
                  ? "border-gold/40 text-jewel"
                  : "border-gold/20 text-ink-soft"
            }`}
          >
            {number}. {label}
          </li>
        );
      })}
    </ol>
  );
}
