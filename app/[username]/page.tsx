"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Preview from "@/components/Preview";
import { useContractMethods } from "@/hooks/useContractMethods";
import { parseProfileData, walletError, type ProfileDraft } from "@/lib/onboarding";
import { Button } from "@/components/ui/button";
export default function UserProfile() {
  const params = useParams<{ username: string }>();
  const username = (Array.isArray(params.username) ? params.username[0] : params.username).replace(/^@/, "");
  const { getProfileByUsername, isSmartContractInitialized, isInitializing, contractError, retryContract } = useContractMethods();
  const [result, setResult] = useState<{ username: string; profile: ProfileDraft | null; error?: string } | null>(null);
  useEffect(() => {
    let cancelled = false;
    if (!isSmartContractInitialized) return;
    getProfileByUsername(username).then(data => {
      if (!cancelled) setResult({ username, profile: data ? parseProfileData(data) : null });
    }).catch(error => { if (!cancelled) setResult({ username, profile: null, error: walletError(error) }); });
    return () => { cancelled = true; };
  }, [username, getProfileByUsername, isSmartContractInitialized]);
  const current = result?.username === username ? result : null;
  const error = contractError ?? current?.error;
  return <main className="w-full flex-1 bg-[#f7f4ee] px-4 py-8 sm:px-6 sm:py-12">
    <div className="mx-auto max-w-[880px]">{error ? <div role="alert"><h1 className="mb-4 text-2xl font-medium">Profile unavailable</h1><p>{error}</p><Button className="mt-4 border border-gray-300 bg-white text-gray-900" onClick={retryContract}>Retry profile lookup</Button></div>
      : isInitializing || !current ? <p role="status">Reading the profile from Avalanche C-Chain…</p>
      : !current.profile ? <><h1 className="text-2xl font-medium">Profile not found</h1><p>This username has no published profile on Avalanche C-Chain.</p></>
      : <Preview isPreview={false} profile={current.profile} />}</div>
  </main>;
}
