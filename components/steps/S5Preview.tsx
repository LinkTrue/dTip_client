"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatEther } from "ethers";
import { Steps, useSteps } from "@/context/StepsContext";
import { useGlobalState } from "@/context/GlobalStateContext";
import { useBlockchain } from "@/context/BlockchainProvider";
import { useContractMethods } from "@/hooks/useContractMethods";
import { PROFILE_NETWORK, PENDING_KEY, PROFILE_CONTRACT_ADDRESS, getNetworkName, isRegistrationTransaction, parseProfileData, pendingSchema, profileEntries, validateProfile, walletError, type PendingRegistration } from "@/lib/onboarding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InfoTip } from "@/components/ui/info";
import styles from "@/app/start/start.module.css";
export default function S5Preview() {
  const { setStep } = useSteps();
  const { userProfile, areTertmsAgreed, setAreTertmsAgreed } = useGlobalState();
  const { signer, provider } = useBlockchain();
  const { getProfileByWallet, estimatePublish, publish, isSmartContractInitialized, isInitializing, contractError, retryContract } = useContractMethods();
  const [origin, setOrigin] = useState("");
  const [restored, setRestored] = useState(false);
  const [pending, setPending] = useState<PendingRegistration | null>(null);
  const [confirmed, setConfirmed] = useState<PendingRegistration | null>(null);
  const [awaitingWallet, setAwaitingWallet] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [checkMessage, setCheckMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [preflight, setPreflight] = useState<{ key: string; ownerProfile?: string; fee?: bigint; balance?: bigint; error?: string } | null>(null);
  const submitting = useRef(false);
  const submitted = useRef<PendingRegistration | null>(null);
  const invalid = validateProfile(userProfile);
  const key = JSON.stringify([userProfile, signer?.address]);
  useEffect(() => { setAreTertmsAgreed(false); }, [key, setAreTertmsAgreed]);
  const current = preflight?.key === key ? preflight : null;
  const busy = awaitingWallet || !!pending;
  useEffect(() => {
    setOrigin(window.location.origin);
    try {
      const saved = sessionStorage.getItem(PENDING_KEY);
      if (saved) {
        const parsed = pendingSchema.safeParse(JSON.parse(saved));
        if (!parsed.success) throw new Error("Saved transaction details do not match Avalanche C-Chain. Check your wallet activity before publishing again.");
        submitted.current = parsed.data;
        setPending(parsed.data);
      }
    } catch (error) { setStorageError(walletError(error)); }
    setRestored(true);
  }, []);
  useEffect(() => {
    if (!busy) return;
    const preventLeaving = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", preventLeaving);
    return () => window.removeEventListener("beforeunload", preventLeaving);
  }, [busy]);
  useEffect(() => {
    let cancelled = false;
    if (!restored || busy || confirmed || !signer || !isSmartContractInitialized || invalid) return;
    setPreflight(null);
    (async () => {
      const profile = await getProfileByWallet(signer.address);
      const ownerProfile = profile ? parseProfileData(profile).username : "";
      if (ownerProfile) { if (!cancelled) setPreflight({ key, ownerProfile }); return; }
      const { keys, values } = profileEntries(userProfile);
      const estimate = await estimatePublish(userProfile.username, keys, values);
      if (!cancelled) setPreflight({ key, ...estimate });
    })().catch(error => { if (!cancelled) setPreflight({ key, error: walletError(error) }); });
    return () => { cancelled = true; };
  }, [key, signer, userProfile, getProfileByWallet, estimatePublish, isSmartContractInitialized, invalid, attempt, restored, busy, confirmed]);
  useEffect(() => {
    if (!pending) return;
    let cancelled = false;
    let checking = false;
    const check = async () => {
      if (checking) return;
      checking = true;
      try {
        const receipt = await provider.getTransactionReceipt(pending.hash);
        if (cancelled) return;
        if (!receipt) { setCheckMessage("Waiting for Avalanche C-Chain confirmation. Do not publish again."); return; }
        const transaction = await provider.getTransaction(pending.hash);
        if (cancelled) return;
        if (!transaction) throw new Error("Transaction details are temporarily unavailable. Keep its hash and retry the status check.");
        if (receipt.status !== 1 || !isRegistrationTransaction(transaction, pending, PROFILE_CONTRACT_ADDRESS)) {
          setError("This transaction failed or was replaced without publishing this profile. Your draft is still here.");
          setPending(null); submitted.current = null;
          try { sessionStorage.removeItem(PENDING_KEY); } catch { setStorageError("Could not clear the transaction record. Check your wallet before another publish."); }
          setAttempt(value => value + 1);
          return;
        }
        // A successful receipt alone is not enough: verify the registered profile on Avalanche C-Chain.
        const profile = await getProfileByWallet(pending.owner);
        if (cancelled) return;
        if (!profile || parseProfileData(profile).username !== pending.username) throw new Error("The transaction confirmed, but the profile is not readable yet. Retry the status check.");
        setConfirmed(pending); setPending(null); submitted.current = null;
        try { sessionStorage.removeItem(PENDING_KEY); } catch { /* Success remains visible even if browser storage is unavailable. */ }
      } catch (error) { if (!cancelled) setCheckMessage(`${walletError(error)} No additional transaction has been sent.`); }
      finally { checking = false; }
    };
    void check();
    const timer = window.setInterval(check, 12000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [pending, provider, getProfileByWallet, attempt]);

  const canPublish = restored && !busy && !confirmed && !invalid && !!signer && isSmartContractInitialized && !!current && !current.error && !current.ownerProfile && current.fee != null && current.balance != null && current.balance >= current.fee && areTertmsAgreed && !storageError;
  const handlePublish = async () => {
    if (!canPublish || submitting.current || !signer) return;
    submitting.current = true; submitted.current = null;
    const owner = signer.address;
    const username = userProfile.username;
    setError(null);
    try {
      sessionStorage.setItem(`${PENDING_KEY}:storage-check`, "1");
      sessionStorage.removeItem(`${PENDING_KEY}:storage-check`);
    } catch {
      setStorageError("Transaction recovery storage is unavailable. Enable browser storage before publishing.");
      submitting.current = false;
      return;
    }
    try {
      const { keys, values } = profileEntries(userProfile);
      setAwaitingWallet(true);
      await publish(username, keys, values, hash => {
        const record: PendingRegistration = { hash, owner, username, chainId: PROFILE_NETWORK.chainId };
        submitted.current = record; setPending(record);
        try { sessionStorage.setItem(PENDING_KEY, JSON.stringify(record)); }
        catch { setStorageError(`Transaction submitted, but recovery could not be saved. Keep this tab open and save this hash: ${hash}`); }
        setAwaitingWallet(false);
      });
      setAttempt(value => value + 1);
    } catch (error) {
      if (submitted.current) setCheckMessage(`${walletError(error)} Checking the submitted transaction before allowing another publish.`);
      else setError(walletError(error));
    } finally { setAwaitingWallet(false); submitting.current = false; }
  };
  if (confirmed) return <>
    <h2 tabIndex={-1}>Your profile is published</h2><p>@{confirmed.username} is live on Avalanche C-Chain</p>
    <p className={styles.address}>{origin}/{confirmed.username}</p>
    <div className={styles.actions}><Link className={styles.primary} href={`/${confirmed.username}`}>View and share your profile</Link>
      <a href={`${PROFILE_NETWORK.explorerUrl}/tx/${confirmed.hash}`} target="_blank" rel="noopener noreferrer">View transaction</a></div>
  </>;
  return <>
    <div className={styles.labelRow}><h2 tabIndex={-1}>Review and publish</h2><InfoTip label="What publishing does">The connected wallet controls your profile. Publishing stores your links and receiving addresses on Avalanche C-Chain mainnet; it does not send a tip.</InfoTip></div>
    <p>Public on Avalanche C-Chain · editing is not available yet</p>
    <section className={styles.section}><div className={styles.row}><h3>Your profile link</h3><Button className={styles.quiet} disabled={busy} onClick={() => setStep(Steps.Username)}>Edit username</Button></div>
      <p className={styles.address}>{origin}/{userProfile.username}</p></section>
    <section className={styles.section}><div className={styles.row}><h3>Payment and social links</h3><Button className={styles.quiet} disabled={busy} onClick={() => setStep(Steps.Web2Addresses)}>Edit links</Button></div>
      {!userProfile.web2Items.length ? <p>No payment or social links added</p> : <ul className={styles.list}>{userProfile.web2Items.map(item => <li key={item.iconUrl} className={styles.address}>{item.fullURL}</li>)}</ul>}</section>
    <section className={styles.section}><div className={styles.row}><h3>Receiving wallets</h3><Button className={styles.quiet} disabled={busy} onClick={() => setStep(Steps.Web3Addresses)}>Edit receiving wallets</Button></div>
      <ul className={styles.list}>{userProfile.web3Items.map(item => <li className={styles.item} key={item.icon}><div><h3>{getNetworkName(item.icon)}</h3><p className={styles.address}>{item.walletAddress}</p></div></li>)}</ul></section>
    <section className={styles.section} aria-live="polite"><h3>Publishing wallet</h3>
      <p className={styles.address}>{signer?.address ?? "Connect your wallet using the button above"}</p>
      <p>Avalanche C-Chain mainnet · fees in AVAX</p>
      {invalid && <p className={styles.error}>{invalid}</p>}
      {contractError && <p className={styles.error}>{contractError}</p>}
      {isInitializing && <p role="status">Connecting to the profile contract…</p>}
      {signer && isSmartContractInitialized && !invalid && !current && !busy && <p role="status">Checking wallet and network fee…</p>}
      {current?.ownerProfile && <p>This wallet already owns <Link href={`/${encodeURIComponent(current.ownerProfile)}`}>@{current.ownerProfile}</Link>. Use a different wallet to register another profile.</p>}
      {current?.error && <p className={styles.error}>{current.error}</p>}
      {current?.fee != null && <><div className={styles.labelRow}><p>Estimated fee: <strong>{formatEther(current.fee)} AVAX</strong></p><InfoTip label="How the network fee is estimated">Includes 20% headroom for gas changes. Your wallet shows the final AVAX fee before you confirm.</InfoTip></div><p className={styles.help}>Balance: {formatEther(current.balance ?? 0n)} AVAX</p>
        {(current.balance ?? 0n) < current.fee && <p className={styles.error}>Not enough AVAX on Avalanche C-Chain for the fee</p>}</>}
      {!busy && signer && <Button className={styles.quiet} onClick={() => { retryContract(); setAttempt(value => value + 1); }}>Refresh checks</Button>}
    </section>
    {pending && <section className={styles.notice} aria-live="polite"><h3>Transaction submitted</h3><p>Profile: @{pending.username}</p><p className={styles.address}>Owner: {pending.owner}</p>
      <p className={styles.address}>{pending.hash}</p><a href={`${PROFILE_NETWORK.explorerUrl}/tx/${pending.hash}`} target="_blank" rel="noopener noreferrer">View on Avalanche explorer</a>
      <p role="status">{checkMessage || "Checking the transaction status…"}</p><Button className={styles.secondary} onClick={() => setAttempt(value => value + 1)}>Check transaction status</Button></section>}
    <label className={styles.check}><Input type="checkbox" checked={areTertmsAgreed} disabled={busy} onChange={event => setAreTertmsAgreed(event.target.checked)} />
      <span>I checked the receiving addresses and agree to the <a href="https://dtip.gitbook.io/docs/terms/terms-of-use" target="_blank" rel="noopener noreferrer">Terms of use</a> and <a href="https://dtip.gitbook.io/docs/terms/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</a>.</span></label>
    {error && <p className={styles.error} role="alert">{error}</p>}
    {storageError && <p className={styles.error} role="alert">{storageError}</p>}
    <div className={styles.actions}><Button className={styles.secondary} disabled={busy} onClick={() => setStep(Steps.Web3Addresses)}>Back</Button>
      <Button className={styles.primary} disabled={!canPublish} onClick={handlePublish}>{awaitingWallet ? "Confirm in your wallet…" : pending ? "Waiting for confirmation…" : "Publish profile"}</Button></div>
  </>;
}
