"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import { useGlobalState } from "@/context/GlobalStateContext";
import { getNetworkName, safeLink, type ProfileDraft } from "@/lib/onboarding";
import { CopyButton } from "./ui/copyButton";
import { Label } from "./ui/label";
import { InfoTip } from "./ui/info";

export default function Preview({ isPreview = false, profile }: { isPreview: boolean; profile?: ProfileDraft }) {
  const { userProfile } = useGlobalState();
  const displayed = profile ?? userProfile;
  const [origin, setOrigin] = useState("");
  const [selection, setSelection] = useState("");
  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => { setSelection(displayed.web3Items.length === 1 ? "0" : ""); }, [displayed]);
  const wallet = selection === "" ? undefined : displayed.web3Items[Number(selection)];
  const network = wallet ? getNetworkName(wallet.icon) : "";
  const pageUrl = `${origin}/${encodeURIComponent(displayed.username)}`;
  return <article className="rounded-2xl border border-black/10 bg-white p-6 text-[#1f1b16] sm:p-8">
    <header className="mb-8"><div className="mb-6 grid h-16 w-16 place-items-center rounded-xl bg-[#facc15] font-serif text-3xl" aria-hidden="true">{displayed.username.slice(0, 1).toUpperCase()}</div>
      <h1 className="text-3xl font-medium">@{displayed.username}</h1><p className="mt-2 text-[#5e554a]">Payment links and crypto receiving addresses</p></header>
    {!!displayed.web2Items.length && <section className="mt-8 border-t border-black/10 pt-6"><h2 className="mb-4 text-xl font-medium">Payment and social links</h2>
      <ul className="grid gap-4">{displayed.web2Items.map((item, index) => {
        const href = safeLink(item.fullURL);
        if (!href) return null;
        return <li key={`${item.iconUrl}-${index}`}><a href={href} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center gap-3 rounded-lg border border-black/10 p-3 hover:bg-[#f7f4ee] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current">
          {/^\/icons\/[^/]+\/[^/]+\.svg$/.test(item.iconUrl) && <Image src={item.iconUrl} width={24} height={24} alt="" />}
          <span className="min-w-0 break-all text-sm">{item.fullURL}</span></a></li>;
      })}</ul></section>}
    {!!displayed.web3Items.length && <section className="mt-8 border-t border-black/10 pt-6"><div className="mb-4 flex items-center justify-between gap-2"><h2 className="text-xl font-medium">Send crypto</h2><InfoTip label="How crypto transfers work">dTip lists receiving addresses; it does not process transfers. Use the same network in your sending wallet. The QR code contains the address and does not select a network.</InfoTip></div>
      <Label htmlFor="public-receiving-network">Receiving network</Label>
      <select id="public-receiving-network" value={selection} onChange={event => setSelection(event.target.value)} className="mt-2 min-h-12 w-full rounded-lg border border-black/20 bg-white p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current">
        <option value="">Choose a network</option>{displayed.web3Items.map((item, index) => <option key={`${item.icon}-${index}`} value={String(index)}>{getNetworkName(item.icon)}{displayed.web3Items.filter(other => other.icon === item.icon).length > 1 ? ` · ${item.walletAddress.slice(0, 8)}…${item.walletAddress.slice(-6)}` : ""}</option>)}
      </select>
      {wallet && network !== "Unsupported network" && <div className="mt-6 grid justify-items-start gap-4" aria-live="polite">
        <p className="font-medium">{network} only</p><p className="max-w-full break-all font-mono text-sm">{wallet.walletAddress}</p>
        <CopyButton title={`Copy ${network} address`} textToCopy={wallet.walletAddress} />
        <QRCodeSVG value={wallet.walletAddress} size={200} level="M" marginSize={4} title={`Receiving address on ${network}. Select this same network in your wallet.`} />
        <p className="text-sm text-[#5e554a]">Select {network} in your sending wallet</p>
      </div>}
      {wallet && network === "Unsupported network" && <p className="mt-4 text-sm text-red-800" role="alert">This profile contains a network this app cannot identify safely. Confirm the network directly with the profile owner before sending funds.</p>}
    </section>}
    {!isPreview && <section className="mt-8 border-t border-black/10 pt-6"><h2 className="mb-4 text-xl font-medium">Share this profile</h2><p className="mb-4 break-all text-sm">{pageUrl}</p>
      <CopyButton title="Copy profile link" textToCopy={pageUrl} />
      <div className="mt-4 flex flex-wrap gap-6 text-sm underline underline-offset-4">{[
        ["X", `https://twitter.com/share?url=${encodeURIComponent(pageUrl)}`],
        ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`],
        ["WhatsApp", `https://api.whatsapp.com/send?text=${encodeURIComponent(pageUrl)}`],
      ].map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center">Share on {label}</a>)}</div>
      <Link href="/start" className="mt-8 inline-flex min-h-12 items-center rounded-lg border border-black/20 px-4 text-sm font-medium hover:bg-[#f7f4ee]">Create your own dTip profile</Link>
    </section>}
  </article>;
}
