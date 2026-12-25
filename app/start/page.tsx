"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { useSteps, Steps } from "@/context/StepsContext";
import { useGlobalState } from "@/context/GlobalStateContext";
import { getNetworkName, PENDING_KEY, RECEIVING_NETWORKS } from "@/lib/onboarding";
import ConnectWallet from "@/components/ConnectWallet";
import Step1 from "@/components/steps/S1Main";
import Step2 from "@/components/steps/S2Username";
import Step3 from "@/components/steps/S3Web2Items";
import Step4 from "@/components/steps/S4Web3Items";
import Step5 from "@/components/steps/S5Preview";
import { InfoTip } from "@/components/ui/info";
import styles from "./start.module.css";
const labels = ["Start", "Profile link", "Your links", "Receiving wallets", "Review"];
export default function Home() {
  const { currentStep, setStep } = useSteps();
  const { userProfile, draftReady, draftStorageError } = useGlobalState();
  const active = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try { if (sessionStorage.getItem(PENDING_KEY)) setStep(Steps.Preview); } catch { /* Publishing checks storage before opening the wallet. */ }
  }, [setStep]);
  useEffect(() => {
    active.current?.querySelector<HTMLElement>("h2")?.focus();
  }, [currentStep, draftReady]);
  return <main className={styles.page}><div className={styles.container}>
    <div className={styles.heading}>
      <div><h1>Your dTip profile</h1><p>Publish on Avalanche C-Chain mainnet · fees in AVAX</p></div>
      <ConnectWallet />
    </div>
    <nav aria-label="Profile setup progress"><ol className={styles.progress}>
      {labels.map((label, index) => <li key={label} aria-current={index === currentStep ? "step" : undefined}>
        <span className={styles.number}>{index + 1}</span>{label}
      </li>)}
    </ol></nav>
    {!draftReady ? <p role="status">Restoring your draft…</p> : <>
      {draftStorageError && <p className={styles.error} role="alert">{draftStorageError}</p>}
      <div className={styles.layout}>
        <div ref={active} className={`${styles.panel} ${currentStep === Steps.Preview ? styles.fullWidth : ""}`}>
          {currentStep === Steps.Main && <Step1 />}
          {currentStep === Steps.Username && <Step2 />}
          {currentStep === Steps.Web2Addresses && <Step3 />}
          {currentStep === Steps.Web3Addresses && <Step4 />}
          {currentStep === Steps.Preview && <Step5 />}
        </div>
        {currentStep !== Steps.Preview && <aside className={`${styles.panel} ${styles.aside}`} aria-label="Your draft preview">
          <div className={styles.previewTitle}>Profile preview</div>
          <div className={styles.previewName} aria-hidden="true">{userProfile.username.slice(0, 1).toUpperCase() || "d"}</div>
          <h3>@{userProfile.username || "yourname"}</h3>
          <p className={styles.help}>Draft · not published</p>
          {userProfile.web3Items.map((item, index) => <div key={`${item.icon}-${index}`} className={styles.previewRow}>
            {RECEIVING_NETWORKS.some(network => network.icon === item.icon) && <Image src={item.icon} alt="" width={24} height={24} />}
            <div><span>{getNetworkName(item.icon)}</span><p className={styles.address}>{item.walletAddress}</p></div>
          </div>)}
          <div className={styles.notice}>{userProfile.web2Items.length} payment or social links · {userProfile.web3Items.length} receiving wallets</div>
          <div className={`${styles.labelRow} ${styles.section}`}><span className={styles.help}>Draft saved on this browser</span><InfoTip label="About draft storage">Drafts stay in this browser until you publish. Never enter private keys or recovery phrases.</InfoTip></div>
        </aside>}
      </div>
    </>}
  </div></main>;
}
