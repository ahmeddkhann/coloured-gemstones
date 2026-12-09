export type WalletMethod = "easypaisa" | "jazzcash";

export type WalletPreview = {
  method: WalletMethod;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    notes: string;
  };
  mobile: string;
  accountName: string;
  cnicLast6: string;
  items: {
    name: string;
    quantity: number;
    price: number;
    image: string;
  }[];
  subtotal: number;
};

// shortcut: sessionStorage preview only, swap for the provider call once payments are approved.
const KEY = "cg-wallet-preview";

export function isWalletMethod(value: string): value is WalletMethod {
  return value === "easypaisa" || value === "jazzcash";
}

export function walletLabel(method: WalletMethod) {
  return method === "easypaisa" ? "EasyPaisa" : "JazzCash";
}

export function isMobileAccount(value: string) {
  return /^03\d{9}$/.test(value);
}

export function isCnicLast6(value: string) {
  return /^\d{6}$/.test(value);
}

export function maskMobile(mobile: string) {
  if (mobile.length < 7) {
    return mobile;
  }
  return `${mobile.slice(0, 4)}••••${mobile.slice(-3)}`;
}

export function saveWalletPreview(draft: WalletPreview) {
  sessionStorage.setItem(KEY, JSON.stringify(draft));
}

export function readWalletPreview(): WalletPreview | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as WalletPreview;
    if (!parsed || !isWalletMethod(parsed.method) || !parsed.customer?.name) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
