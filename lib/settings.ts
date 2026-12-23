import { z } from "zod";

// Choices from Settings, saved in this browser. They're in a cookie, so the server
// can draw the page with them and nothing changes on screen after it loads.
export const SETTINGS_COOKIE = "settings";

// A missing or broken value falls back to its default.
const settingsSchema = z.object({
  view: z.enum(["list", "card", "compact"]).catch("list"),
  readOnScroll: z.boolean().catch(false),
  showExcerpts: z.boolean().catch(true),
  openInNewTab: z.boolean().catch(true),
  // How often open pages look for new articles. 0 = only when you press refresh.
  syncMinutes: z
    .union([z.literal(0), z.literal(15), z.literal(30), z.literal(60)])
    .catch(30),
});

export type Settings = z.infer<typeof settingsSchema>;

export const defaultSettings: Settings = settingsSchema.parse({});

// Reads the cookie's value.
export function parseSettings(value: string | undefined): Settings {
  if (!value) return defaultSettings;
  try {
    return settingsSchema.parse(JSON.parse(value));
  } catch {
    return defaultSettings;
  }
}

const YEAR_SECONDS = 365 * 24 * 60 * 60;

// The text to give document.cookie.
export function settingsCookie(settings: Settings): string {
  const value = encodeURIComponent(JSON.stringify(settings));
  return `${SETTINGS_COOKIE}=${value}; path=/; max-age=${YEAR_SECONDS}; samesite=lax`;
}
