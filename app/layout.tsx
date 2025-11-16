import "./globals.css";
import { ReactNode } from "react";
import { SessionProviderClient } from "../components/SessionProviderClient";
import Link from "next/link";

export const metadata = {
  title: "DocumentManagement",
  description: "Pharmaceutical Document Management System",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <SessionProviderClient>
          <header className="border-b bg-white">
            <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
              <div className="font-semibold">DocumentManagement</div>
              <div className="flex gap-4 text-sm">
                <Link href="/">Dashboard</Link>
                <Link href="/documents/new">New Document</Link>
                <Link href="/types">Document Types</Link>
                <Link href="/audit">Audit Log</Link>
              </div>
            </nav>
          </header>
          <main className="mx-auto max-w-6xl p-4">{children}</main>
        </SessionProviderClient>
      </body>
    </html>
  );
}
