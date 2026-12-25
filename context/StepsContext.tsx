"use client";
import { createContext, useState, useContext, useCallback, type ReactNode } from "react";
export enum Steps { Main, Username, Web2Addresses, Web3Addresses, Preview }
interface StepsContextType { currentStep: Steps; nextStep: () => void; prevStep: () => void; setStep: (step: Steps) => void }
const StepsContext = createContext<StepsContextType | undefined>(undefined);
export function StepsProvider({ children }: { children: ReactNode }) {
  const [currentStep, setCurrentStep] = useState<Steps>(Steps.Main);
  const setStep = useCallback((step: Steps) => setCurrentStep(Math.max(Steps.Main, Math.min(Steps.Preview, step))), []);
  return <StepsContext.Provider value={{
    currentStep,
    nextStep: () => setCurrentStep(step => Math.min(Steps.Preview, step + 1)),
    prevStep: () => setCurrentStep(step => Math.max(Steps.Main, step - 1)),
    setStep,
  }}>{children}</StepsContext.Provider>;
}
export function useSteps() {
  const context = useContext(StepsContext);
  if (!context) throw new Error("useSteps must be used within StepsProvider");
  return context;
}
