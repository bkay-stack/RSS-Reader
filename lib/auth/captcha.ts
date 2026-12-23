// The "are you human?" check from Cloudflare Turnstile. It's off until
// NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. See "CAPTCHA" in README.md.

const SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const LOAD_TIMEOUT_MS = 15_000;

type Turnstile = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      appearance: "interaction-only";
      callback: (token: string) => void;
      "error-callback": () => void;
    },
  ) => string;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

export class CaptchaError extends Error {
  constructor() {
    super("We couldn't check that you're human. Reload the page and try again.");
  }
}

let loading: Promise<Turnstile> | undefined;

function loadTurnstile(): Promise<Turnstile> {
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      loading = undefined; // try again next time
      script.remove();
      reject(new CaptchaError());
    };
    const timer = setTimeout(fail, LOAD_TIMEOUT_MS);
    script.src = SCRIPT_URL;
    script.onerror = () => {
      clearTimeout(timer);
      fail();
    };
    script.onload = () => {
      clearTimeout(timer);
      if (window.turnstile) resolve(window.turnstile);
      else fail();
    };
    document.head.append(script);
  });
  return loading;
}

// A one-time token for one sign-in request, or undefined when the check is off.
// Most people see nothing. If Cloudflare isn't sure, a box to tick shows at the bottom.
export async function getCaptchaToken(): Promise<string | undefined> {
  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (!sitekey) return undefined;

  const turnstile = await loadTurnstile();
  const container = document.createElement("div");
  container.className = "fixed inset-x-0 bottom-6 z-50 flex justify-center";
  document.body.append(container);

  let widgetId: string | undefined;
  try {
    return await new Promise<string>((resolve, reject) => {
      widgetId = turnstile.render(container, {
        sitekey,
        appearance: "interaction-only",
        callback: resolve,
        "error-callback": () => reject(new CaptchaError()),
      });
    });
  } finally {
    if (widgetId) turnstile.remove(widgetId);
    container.remove();
  }
}
