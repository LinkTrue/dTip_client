"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useGlobalState } from "@/context/GlobalStateContext";
import { getNetworkName, safeLink, type ProfileDraft } from "@/lib/onboarding";
import { CopyButton } from "./ui/copyButton";
import { Label } from "./ui/label";
import { InfoTip } from "./ui/info";
import styles from "./Preview.module.css";

export default function Preview({ isPreview = false, profile }: { isPreview: boolean; profile?: ProfileDraft }) {
  const { userProfile } = useGlobalState();
  const displayed = profile ?? userProfile;
  const [origin, setOrigin] = useState("");
  const [selection, setSelection] = useState("");
  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => { setSelection(displayed.web3Items.length === 1 ? "0" : ""); }, [displayed]);
  const wallet = selection === "" ? undefined : displayed.web3Items[Number(selection)];
  const network = wallet ? getNetworkName(wallet.icon) : "";
  const pageUrl = origin ? `${origin}/${encodeURIComponent(displayed.username)}` : "";

  return <article className={styles.profile}>
    <header className={styles.identity}>
      <div className={styles.avatar} aria-hidden="true">{displayed.username.slice(0, 1).toUpperCase()}</div>
      <div className={styles.identityText}>
        <p className={styles.meta}>dTip profile</p>
        <h1>@{displayed.username}</h1>
        <p className={styles.description}>Payment links and crypto receiving addresses</p>
      </div>
    </header>

    {!!displayed.web2Items.length && <section className={styles.section}>
      <h2>Payment and social links</h2>
      <ul className={styles.links}>{displayed.web2Items.map((item, index) => {
        const href = safeLink(item.fullURL);
        if (!href) return null;
        const destination = new URL(href);
        return <li key={`${item.iconUrl}-${index}`}>
          <a href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
            <span className={styles.linkIcon}>
              {/^\/icons\/[^/]+\/[^/]+\.svg$/.test(item.iconUrl) && <Image src={item.iconUrl} width={24} height={24} alt="" />}
            </span>
            <span className={styles.linkText}>
              <span className={styles.linkName}>{destination.protocol === "mailto:" ? "Email" : destination.hostname.replace(/^www\./, "")}</span>
              <span className={styles.linkDestination}>{destination.protocol === "mailto:" ? destination.pathname : item.fullURL}</span>
            </span>
            <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </li>;
      })}</ul>
    </section>}

    {!!displayed.web3Items.length && <section className={styles.section}>
      <div className={styles.headingRow}>
        <h2>Send crypto</h2>
        <InfoTip label="How crypto transfers work">dTip lists receiving addresses; it does not process transfers. Use the same network in your sending wallet. The QR code contains the address and does not select a network.</InfoTip>
      </div>
      <div className={styles.receiving}>
        <div className={styles.walletDetails}>
          <Label htmlFor="public-receiving-network">Receiving network</Label>
          <select id="public-receiving-network" value={selection} onChange={event => setSelection(event.target.value)} className={styles.select}>
            <option value="">Choose a network</option>{displayed.web3Items.map((item, index) => <option key={`${item.icon}-${index}`} value={String(index)}>{getNetworkName(item.icon)}{displayed.web3Items.filter(other => other.icon === item.icon).length > 1 ? ` · ${item.walletAddress.slice(0, 8)}…${item.walletAddress.slice(-6)}` : ""}</option>)}
          </select>
          <div className={styles.walletResult} aria-live="polite">
            {wallet && network !== "Unsupported network" ? <>
              <p className={styles.networkNotice}>{network} only</p>
              <p className={styles.address}>{wallet.walletAddress}</p>
              <CopyButton title={`Copy ${network} address`} textToCopy={wallet.walletAddress} />
              <p className={styles.help}>Select {network} in your sending wallet</p>
            </> : wallet ? <p className={styles.error} role="alert">This profile contains a network this app cannot identify safely. Confirm the network directly with the profile owner before sending funds.</p>
              : <p className={styles.help}>Choose a network to see its receiving address and QR code</p>}
          </div>
        </div>
        {wallet && network !== "Unsupported network" && <figure className={styles.addressQr}>
          <QRCodeSVG value={wallet.walletAddress} size={176} level="M" marginSize={4} bgColor="#ffffff" fgColor="#1f1b16" title={`Receiving address on ${network}. Select this same network in your wallet.`} />
          <figcaption>Scan receiving address<br /><span>{network} only</span></figcaption>
        </figure>}
      </div>
    </section>}

    {!isPreview && <section className={`${styles.section} ${styles.sharing}`}>
      <div className={styles.shareDetails}>
        <h2>Share this profile</h2>
        <p className={styles.help}>One link to all of @{displayed.username}’s payment details</p>
        {pageUrl ? <>
          <p className={styles.profileUrl}>{pageUrl}</p>
          <CopyButton title="Copy profile link" textToCopy={pageUrl} />
          <div className={styles.socialLinks}>{[
            ["X", `https://twitter.com/share?url=${encodeURIComponent(pageUrl)}`],
            ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`],
            ["WhatsApp", `https://api.whatsapp.com/send?text=${encodeURIComponent(pageUrl)}`],
          ].map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${label}`}>{label}<ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" /></a>)}</div>
        </> : <p role="status" className={styles.help}>Preparing profile link…</p>}
      </div>
      {pageUrl && <figure className={styles.profileQr}>
        <QRCodeSVG value={pageUrl} size={192} level="M" marginSize={4} bgColor="#ffffff" fgColor="#1f1b16" title={`Open @${displayed.username}’s dTip profile`} />
        <figcaption><span className={styles.qrHandle}>@{displayed.username}</span><span>Scan to open this profile</span></figcaption>
      </figure>}
      <div className={styles.createProfile}><span>Your payment details, together</span><Link href="/start">Create your own dTip profile<ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" /></Link></div>
    </section>}
  </article>;
}
