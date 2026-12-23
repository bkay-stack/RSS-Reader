"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { defaultSettings, settingsCookie, type Settings } from "@/lib/settings";

type SettingsContextValue = {
  settings: Settings;
  updateSettings: (changes: Partial<Settings>) => void;
};

const SettingsContext = createContext<SettingsContextValue>({
  settings: defaultSettings,
  updateSettings: () => {},
});

type SettingsProviderProps = {
  initialSettings: Settings; // from the cookie, read on the server
  children: ReactNode;
};

export function SettingsProvider({
  initialSettings,
  children,
}: SettingsProviderProps) {
  const [settings, setSettings] = useState(initialSettings);

  function updateSettings(changes: Partial<Settings>) {
    const next = { ...settings, ...changes };
    setSettings(next);
    document.cookie = settingsCookie(next);
  }

  return (
    <SettingsContext value={{ settings, updateSettings }}>
      {children}
    </SettingsContext>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
