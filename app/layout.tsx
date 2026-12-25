import React from "react";
import type { Metadata } from "next";
import "./globals.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { Analytics } from "@vercel/analytics/react";
import { Toaster as SimpleToast } from "@/components/ui/toaster";
import { Toaster } from "@/components/ui/sonner";

import { StepsProvider } from "@/context/StepsContext";
import { GlobalStateProvider } from "@/context/GlobalStateContext";
import { SmartContractProvider } from "@/context/SmartContractContext";
import { BlockchainProvider } from "@/context/BlockchainProvider";
import { LoggerProvider } from "@/context/LoggerContext";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = {
  title: "dTip - Your ID-Fi Hub",
  description: 'The easiest way to share your finance addresses with no limits.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`min-h-screen flex flex-col`}
      >
        <header className="border-b border-black/10 bg-[#f7f4ee] text-[#1f1b16]">
          <div className="mx-auto flex min-h-20 max-w-[1208px] items-center justify-between gap-4 px-5 py-4 md:px-6">
            <Link href="/" aria-label="dTip home" className="inline-flex min-h-11 items-center gap-2 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current">
              <Image src="/images/dtip_logo.png" alt="" width={28} height={28} />
              <span className="text-2xl font-medium tracking-tight">dTip</span>
            </Link>
            <nav aria-label="Main navigation" className="flex items-center gap-4 text-sm sm:gap-8">
              <Link href="/blog" className="inline-flex min-h-11 items-center rounded-sm underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current">Blog</Link>
              <Link href="https://dtip.gitbook.io/docs/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-sm underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current">How it works</Link>
              <Link href="/start" className="inline-flex min-h-11 items-center rounded-sm underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current">Join</Link>
            </nav>
          </div>
        </header>

        <LoggerProvider>
          <BlockchainProvider>
            <GlobalStateProvider>
              <StepsProvider>
                <SmartContractProvider>
                  {children}
                  {/* Footer */}
                  <footer className="mt-auto w-full border-t border-black/10 bg-[#f7f4ee] text-[#5e554a] [&_a]:rounded-sm [&_a]:focus-visible:outline [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-4 [&_a]:focus-visible:outline-current">
                    <div className="mx-auto flex max-w-[1208px] flex-col gap-6 px-5 py-8 md:flex-row md:items-center md:justify-between md:px-6">
                      <Link href="/" className="inline-flex min-h-11 items-center text-lg font-medium text-[#1f1b16]">dTip</Link>
                      <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2 text-sm [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:underline-offset-4">
                        <Link href="/blog" className="hover:underline">Blog</Link>
                        <Link
                          href="https://dtip.gitbook.io/docs/"
                          className="hover:underline"
                        >
                          Docs
                        </Link>

                        <Link
                          href="https://github.com/orgs/LinkTrue/repositories"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline"
                        >
                          Source code
                        </Link>

                        <Link
                          className="hover:underline"
                          href="https://dtip.gitbook.io/docs/terms/terms-of-use"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Terms of use
                        </Link>

                        <Link
                          href="https://t.me/+nGn36o2JAv42ODAx"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline"
                        >
                          Join the community
                        </Link>
                      </nav>
                    </div>
                  </footer>
                </SmartContractProvider>
              </StepsProvider>
            </GlobalStateProvider>
          </BlockchainProvider>
          <Toaster position="top-center" expand={true} />
          <SimpleToast />
          <Analytics />
        </LoggerProvider>
      </body>
    </html>
  );
}
