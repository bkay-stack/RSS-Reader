"use client";

import { createContext, useContext, type ReactNode } from "react";

const GuestContext = createContext(false);

type GuestProviderProps = { isGuest: boolean; children: ReactNode };

// Tells every component inside whether the user is a guest.
export function GuestProvider({ isGuest, children }: GuestProviderProps) {
  return <GuestContext value={isGuest}>{children}</GuestContext>;
}

export function useIsGuest() {
  return useContext(GuestContext);
}
