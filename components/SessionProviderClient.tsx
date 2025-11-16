"use client";
import { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";

export function SessionProviderClient({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
