"use client";
import { useState } from "react";
import { useGlobalState } from "@/context/GlobalStateContext";
import { useBlockchain } from "@/context/BlockchainProvider";
import { useSteps } from "@/context/StepsContext";
import { getNetworkName, normalizeReceivingAddress, RECEIVING_NETWORKS, walletError } from "@/lib/onboarding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InfoTip } from "@/components/ui/info";
import styles from "@/app/start/start.module.css";
export default function S4Web3Items() {
  const { prevStep, nextStep } = useSteps();
  const { userProfile, addWeb3Item, removeWeb3Item } = useGlobalState();
  const { signer } = useBlockchain();
  const [icon, setIcon] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  function clear() { setIcon(""); setAddress(""); setError(null); }
  function navigate(action: () => void) {
    if (icon || address.trim()) { setError("Add this wallet or clear the fields before leaving this step"); return; }
    action();
  }
  return <>
    <div className={styles.labelRow}><h2 tabIndex={-1}>Add receiving wallets</h2><InfoTip label="Publishing and receiving networks">Your profile is published on Avalanche C-Chain mainnet. Each receiving address uses the network you select below. Supporters must choose that same network when sending.</InfoTip></div>
    <p>Choose the network your supporters will use</p>
    <form onSubmit={event => {
      event.preventDefault();
      try {
        if (userProfile.web3Items.some(item => item.icon === icon)) throw new Error("This network is already listed. Remove its address first to change it.");
        const walletAddress = normalizeReceivingAddress(icon, address);
        addWeb3Item({ icon, walletAddress }); clear();
      } catch (error) { setError(walletError(error)); }
    }}>
      <div className={styles.field}><Label htmlFor="receiving-network">Receiving network</Label>
        <select id="receiving-network" value={icon} onChange={event => { setIcon(event.target.value); setError(null); }} required>
          <option value="">Choose a network</option>{RECEIVING_NETWORKS.map(network => <option key={network.id} value={network.icon}>{network.name}</option>)}
        </select>
      </div>
      <div className={styles.field}><div className={styles.labelRow}><Label htmlFor="receiving-address">Receiving address</Label><InfoTip label="About receiving addresses">Use an address you control on the selected network. Valid address formatting does not prove ownership or network support.</InfoTip></div>
        <Input id="receiving-address" value={address} onChange={event => { setAddress(event.target.value); setError(null); }} placeholder="0x…" autoComplete="off" autoCapitalize="none" spellCheck={false}
          maxLength={256} aria-describedby="receiving-help receiving-error" />
        <p id="receiving-help" className={styles.help}>Use an address you control</p>
      </div>
      {signer && icon && <Button className={styles.quiet} type="button" onClick={() => { setAddress(signer.address); setError(null); }}>Use connected wallet address</Button>}
      {error && <p id="receiving-error" className={styles.error} role="alert">{error}</p>}
      <div className={`${styles.row} ${styles.section}`}><Button className={styles.secondary} type="submit">Add receiving wallet</Button>
        {(icon || address) && <Button className={styles.quiet} type="button" onClick={clear}>Clear fields</Button>}</div>
    </form>
    <ul className={styles.list} aria-label="Your receiving wallets">{userProfile.web3Items.map((item, index) => <li className={styles.item} key={item.icon}>
      <div><h3>{getNetworkName(item.icon)}</h3><p className={styles.address}>{item.walletAddress}</p></div>
      <Button className={styles.quiet} onClick={() => removeWeb3Item(index)} aria-label={`Remove ${getNetworkName(item.icon)} receiving address`}>Remove</Button>
    </li>)}</ul>
    <div className={styles.actions}><Button className={styles.secondary} onClick={() => navigate(prevStep)}>Back</Button>
      <Button className={styles.primary} disabled={!userProfile.web3Items.length} onClick={() => navigate(nextStep)}>Review profile</Button></div>
  </>;
}
