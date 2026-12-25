"use client";
import { useState, useEffect } from "react";

export default function FAQ() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [answerHeight, setAnswerHeight] = useState(0);

  const toggleAnswer = (index: number) => {
    setActiveIndex(index);
  };

  useEffect(() => {
    const answerElement = document.querySelector(`#answer-${activeIndex}`);
    if (answerElement) {
      setAnswerHeight(answerElement.scrollHeight);
    }
  }, [activeIndex]);

  const faqItems = [
    {
      question: "What is the problem?",
      answer:
        "Cryptocurrency donations often involve multiple wallets, shared through non-transparent third-party services. This contradicts cryptocurrency's core principles of security and verifiability, risking lost donations and confusion due to potential wallet address alteration.",
    },
    {
      question: "What is the solution?",
      answer:
        "dTip is a free, open-source dApp that uses blockchain to consolidate crypto links and wallet addresses, giving you transparency and control. It also allows users to receive donations and tips securely.",
    },
    {
      question: "Who should use dTip?",
      answer:
        "dTip is perfect for anyone wanting to securely share wallet addresses, receive donations or tips, or promote online payment gateways.",
    },
    {
      question:
        "How is dTip different from other bio link tools and donation services?",
      answer:
        "dTip is an open-source directory of payment links and crypto receiving addresses. It does not process transfers. Profile registration is tied to your wallet and published on Avalanche C-Chain. Always verify the receiving network and address before sending funds.",
    },
    {
      question: "How to use dTip?",
      answer:
        "Build a profile on the Avalanche C-Chain mainnet and share a single link in your social media bio to receive payments, donations, or tips.",
    },
    {
      question: "Which blockchain networks does dTip support?",
      answer: "Profiles are published on Avalanche C-Chain mainnet. Receiving addresses currently support BNB Smart Chain, Ethereum, Polygon, Arbitrum One, Optimism, Avalanche C-Chain, and Soneium. Choose the same receiving network in your sending wallet.",
    },
    {
      question: "How is my data stored with dTip?",
      answer:
        "Publishing stores your profile on Avalanche C-Chain mainnet and requires a network fee in AVAX. Your published links and receiving addresses are public.",
    },
    {
      question: "Is it really free?",
      answer:
        "Preparing a draft is free. Publishing a profile requires an Avalanche C-Chain network fee paid in AVAX. The fee varies; review the estimate in dTip and the final amount in your wallet before confirming.",
    },
    {
      question: "Is it really impossible to manipulate my data?",
      answer:
        "Your data is securely tied to your wallet address or private key and the security of the Avalanche C-Chain network. Losing access to your key or wallet means losing access to your data.",
    },
    {
      question: "My desired blockchain is not listed when building my profile!",
      answer:
        "Use only a receiving network listed in the app. Adding a network requires compatible address validation and profile storage support as well as an icon. You can request support through the community or contribute a pull request.",
    },
    {
      question: "Can I contribute to dTip anyhow?",
      answer: "Absolutely! Any contribution is highly welcome!",
    },
    {
      question: "Need human support?",
      answer: "Join the Telegram Group > https://t.me/+nGn36o2JAv42ODAx",
    },
  ];

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md min-h-screen">
      <h1 className="text-2xl font-bold mb-4 text-center">Got questions?</h1>

      <div className="space-y-4">
        {faqItems.map((item, index) => (
          <div
            key={index}
            className={`border-gray-200 pb-4 border-x-2 rounded-xl p-2 cursor-pointer ${activeIndex === index ? "bg-gray-100" : ""}`}
            onMouseEnter={() => toggleAnswer(index)}
          >
            <h2 className="text-lg font-semibold mb-2">
              <div className="flex justify-between">
                {item.question}
                <span className="text-xl">
                  {activeIndex === index ? "-" : "+"}
                </span>
              </div>
            </h2>
            <div
              id={`answer-${index}`}
              style={{
                maxHeight: activeIndex === index ? `${answerHeight}px` : "0",
                transition: "max-height 0.5s ease-in-out",
                overflow: "hidden",
              }}
            >
              <p className="text-gray-700 text-sm leading-relaxed">
                {item.answer}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
