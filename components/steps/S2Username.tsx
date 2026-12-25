"use client";
import { useEffect, useRef, useState } from "react";
import { useSteps } from "@/context/StepsContext";
import { useGlobalState } from "@/context/GlobalStateContext";
import { useContractMethods } from "@/hooks/useContractMethods";
import { validateUsername, walletError } from "@/lib/onboarding";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { InfoTip } from "@/components/ui/info";
import styles from "@/app/start/start.module.css";
export default function S2Username() {
  const { prevStep, nextStep } = useSteps();
  const { userProfile, updateUsername } = useGlobalState();
  const { isUsernameAvailable, isSmartContractInitialized, contractError, retryContract } = useContractMethods();
  const [origin, setOrigin] = useState("");
  const [check, setCheck] = useState<{ name: string; status: "checking" | "available" | "taken" | "error"; message?: string } | null>(null);
  const request = useRef(0);
  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => { request.current += 1; setCheck(null); return () => { request.current += 1; }; }, [userProfile.username, isUsernameAvailable]);
  const error = validateUsername(userProfile.username);
  const current = check?.name === userProfile.username ? check : null;
  return <form onSubmit={event => { event.preventDefault(); if (!error && current?.status !== "taken") nextStep(); }}>
    <div className={styles.labelRow}><h2 tabIndex={-1}>Choose your profile link</h2><InfoTip label="About username availability">Availability checks do not reserve a name. Your username is reserved only after publishing confirms on Avalanche C-Chain.</InfoTip></div>
    <div className={styles.field}>
      <Label htmlFor="username">Username</Label>
      <Input id="username" name="username" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={30}
        value={userProfile.username} onChange={event => { request.current += 1; updateUsername(event.target.value); setCheck(null); }}
        aria-invalid={!!userProfile.username && !!error} aria-describedby="username-help username-status" placeholder="yourname" />
      <span id="username-help" className={styles.help}>3–30 lowercase letters, without spaces</span>
      <p className={styles.address}>{origin}/{userProfile.username || "yourname"}</p>
    </div>
    <div id="username-status" aria-live="polite">
      {userProfile.username && error && <p className={styles.error}>{error}</p>}
      {current?.status === "available" && <p className={styles.success}>Available · reserved after publishing</p>}
      {current?.status === "taken" && <p className={styles.error}>Username taken. Choose another.</p>}
      {current?.status === "error" && <p className={styles.error}>{current.message}</p>}
      {contractError && <p className={styles.help}>Availability check unavailable. Continue drafting or retry.</p>}
    </div>
    <Button className={styles.secondary} type="button" disabled={!!error || current?.status === "checking" || !isSmartContractInitialized}
      onClick={async () => {
        const name = userProfile.username; const id = ++request.current;
        setCheck({ name, status: "checking" });
        try { const available = await isUsernameAvailable(name); if (id === request.current) setCheck({ name, status: available ? "available" : "taken" }); }
        catch (error) { if (id === request.current) setCheck({ name, status: "error", message: walletError(error) }); }
      }}>{current?.status === "checking" ? "Checking availability…" : "Check availability"}</Button>
    {contractError && <Button className={styles.quiet} type="button" onClick={retryContract}>Retry connection</Button>}
    <div className={styles.actions}><Button className={styles.secondary} type="button" onClick={prevStep}>Back</Button>
      <Button className={styles.primary} disabled={!!error || current?.status === "taken" || current?.status === "checking"} type="submit">Continue</Button></div>
  </form>;
}
