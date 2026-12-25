"use client";
import { useRef, useState } from "react";
import { useSteps } from "@/context/StepsContext";
import { useGlobalState } from "@/context/GlobalStateContext";
import SocialMediaComboBox from "@/components/SocialMediaComboBox";
import { normalizeLink, walletError } from "@/lib/onboarding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InfoTip } from "@/components/ui/info";
import styles from "@/app/start/start.module.css";
export default function S3Web2Items() {
  const { prevStep, nextStep } = useSteps();
  const { userProfile, addWeb2Item, removeWeb2Item } = useGlobalState();
  const [icon, setIcon] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const combo = useRef<{ clearSelection: () => void }>(null);
  function clear() { setIcon(""); setUrl(""); setError(null); combo.current?.clearSelection(); }
  function navigate(action: () => void) {
    if (icon || url.trim()) { setError("Add this link or clear the fields before leaving this step"); return; }
    action();
  }
  return <>
    <div className={styles.labelRow}><h2 tabIndex={-1}>Add your links</h2><InfoTip label="Which links can I add?">Add payment pages, websites, social profiles, or email links. These links become public when you publish.</InfoTip></div><p className={styles.help}>Optional</p>
    <form onSubmit={event => {
      event.preventDefault();
      try {
        if (!icon) throw new Error("Choose a service icon");
        if (userProfile.web2Items.some(item => item.iconUrl === icon)) throw new Error("This service is already listed. Remove it first to change its link.");
        if (userProfile.web2Items.length >= 50) throw new Error("You can add up to 50 links");
        addWeb2Item({ iconUrl: icon, fullURL: normalizeLink(url) }); clear();
      } catch (error) { setError(walletError(error)); }
    }}>
      <div className={styles.field}><Label htmlFor="social-service">Service icon</Label>
        <SocialMediaComboBox ref={combo} inputId="social-service" onSelect={(option: { value: string } | null) => { setIcon(option?.value ?? ""); setError(null); }} />
      </div>
      <div className={styles.field}><Label htmlFor="social-url">Link</Label>
        <Input id="social-url" value={url} onChange={event => { setUrl(event.target.value); setError(null); }} maxLength={2048}
          placeholder="https://example.com/yourname" aria-describedby="link-help link-error" />
        <span id="link-help" className={styles.help}>https://, http://, or mailto:you@example.com</span>
      </div>
      {error && <p id="link-error" role="alert" className={styles.error}>{error}</p>}
      <div className={`${styles.row} ${styles.section}`}><Button type="submit" className={styles.secondary}>Add link</Button>
        {(icon || url) && <Button type="button" className={styles.quiet} onClick={clear}>Clear fields</Button>}</div>
    </form>
    <ul className={styles.list} aria-label="Your payment and social links">{userProfile.web2Items.map((item, index) => <li className={styles.item} key={item.iconUrl}>
      <div><h3>{item.iconUrl.split("/").at(-1)?.replace(".svg", "")}</h3><span className={styles.address}>{item.fullURL}</span></div>
      <Button className={styles.quiet} onClick={() => removeWeb2Item(index)} aria-label={`Remove ${item.fullURL}`}>Remove</Button>
    </li>)}</ul>
    <div className={styles.actions}><Button className={styles.secondary} onClick={() => navigate(prevStep)}>Back</Button>
      <Button className={styles.primary} onClick={() => navigate(nextStep)}>{userProfile.web2Items.length ? "Continue" : "Skip for now"}</Button></div>
  </>;
}
