"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DRAFT_KEY, EMPTY_PROFILE, profileSchema, type ProfileDraft, type Web2Item, type Web3Item } from "@/lib/onboarding";
export type { Web2Item, Web3Item } from "@/lib/onboarding";
interface GlobalState {
  userProfile: ProfileDraft;
  setUserProfile: (profile: ProfileDraft) => void;
  updateUsername: (username: string) => void;
  addWeb2Item: (item: Web2Item) => void;
  removeWeb2Item: (index: number) => void;
  addWeb3Item: (item: Web3Item) => void;
  removeWeb3Item: (index: number) => void;
  areTertmsAgreed: boolean;
  setAreTertmsAgreed: (value: boolean) => void;
  draftReady: boolean;
  draftStorageError: string | null;
}
const GlobalStateContext = createContext<GlobalState | undefined>(undefined);
export function GlobalStateProvider({ children }: { children: ReactNode }) {
  const [userProfile, setUserProfile] = useState<ProfileDraft>(EMPTY_PROFILE);
  const [areTertmsAgreed, setAreTertmsAgreed] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [draftStorageError, setDraftStorageError] = useState<string | null>(null);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const result = profileSchema.safeParse(JSON.parse(saved));
        if (result.success) setUserProfile(result.data);
        else setDraftStorageError("The saved draft could not be restored. Start a new draft below.");
      }
    } catch { setDraftStorageError("Draft storage is unavailable. Keep this tab open to retain your changes."); }
    setDraftReady(true);
  }, []);
  useEffect(() => {
    if (!draftReady) return;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(userProfile)); }
    catch { setDraftStorageError("Your draft could not be saved on this browser. Keep this tab open to retain it."); }
  }, [draftReady, userProfile]);
  return <GlobalStateContext.Provider value={{
    userProfile, setUserProfile, areTertmsAgreed, setAreTertmsAgreed, draftReady, draftStorageError,
    updateUsername: username => setUserProfile(profile => ({ ...profile, username })),
    addWeb2Item: item => setUserProfile(profile => ({ ...profile, web2Items: [...profile.web2Items, item] })),
    removeWeb2Item: index => setUserProfile(profile => ({ ...profile, web2Items: profile.web2Items.filter((_, position) => position !== index) })),
    addWeb3Item: item => setUserProfile(profile => ({ ...profile, web3Items: [...profile.web3Items, item] })),
    removeWeb3Item: index => setUserProfile(profile => ({ ...profile, web3Items: profile.web3Items.filter((_, position) => position !== index) })),
  }}>{children}</GlobalStateContext.Provider>;
}
export function useGlobalState() {
  const context = useContext(GlobalStateContext);
  if (!context) throw new Error("useGlobalState must be used within GlobalStateProvider");
  return context;
}
