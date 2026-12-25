"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Check, ExternalLink, Link2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import styles from "./page.module.css";

const audiences = [
  { label: "Supporters", description: "Find someone's payment methods in one place and choose how to support them." },
  { label: "Creators", description: "Give your audience one link for tips, payments, and donations." },
  { label: "NGOs", description: "Bring your donation links and wallet addresses together on one profile." },
  { label: "Activists & help seekers", description: "Share a single place where people can find ways to support your cause." },
  { label: "Freelancers", description: "Keep your payment links and wallet addresses together for clients." },
];

const benefits = [
  { title: "Your payment methods, together", description: "Share one profile instead of a different address for every network." },
  { title: "A profile tied to your wallet", description: "Your profile data is stored on Avalanche C-Chain and tied to your wallet." },
  { title: "A link you can share anywhere", description: "Put it in your bio, send it to a client, or share it with your community." },
  { title: "Room for every kind of support", description: "Use the same profile for your creative work, freelance projects, or cause." },
  { title: "Open source", description: "Explore the code and see how dTip is built." },
];

const exampleNetworks = [
  { name: "Ethereum", icon: "eth", address: "0x71C7…976F" },
  { name: "Bitcoin", icon: "btc", address: "bc1q…8w4k" },
];

export default function LandingPage() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>Your payment identity</p>
              <h1 id="hero-title">Your payment methods<br />One dTip link</h1>
              <p className={styles.heroDescription}>
                Share one profile. Let people choose how to support you, across
                payment links and crypto networks.
              </p>
              <div className={styles.actions}>
                <Button asChild className={styles.primaryAction}>
                  <Link href="/start">Claim my dTip link <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" /></Link>
                </Button>
                <a className={styles.textAction} href="#demo">
                  Watch the demo <ArrowDown size={16} strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className={styles.profileStage}>
              <div className={styles.previewLabel}>
                <span>One profile. More ways to support.</span>
                <span className={styles.exampleLabel}>Example profile</span>
              </div>
              <Card className={styles.profileCard}>
                <div className={styles.profileIdentity}>
                  <div className={styles.avatar} aria-hidden="true">a</div>
                  <div>
                    <p className={styles.profileName}>Alex Morgan</p>
                    <p className={styles.profileHandle}>@alex</p>
                  </div>
                </div>
                <p className={styles.profileBio}>Independent creator. Thanks for supporting my work.</p>

                <div className={styles.profileLink}>
                  <Link2 size={18} strokeWidth={1.5} aria-hidden="true" />
                  <span>dtip.vercel.app/alex</span>
                </div>

                <div className={styles.networkHeading}>
                  <h2>Ways to support</h2>
                  <span>Address</span>
                </div>
                <ul className={styles.networks}>
                  {exampleNetworks.map((network) => (
                    <li key={network.name}>
                      <Image src={`/icons/chains/${network.icon}.svg`} alt="" width={32} height={32} />
                      <span className={styles.networkName}>{network.name}</span>
                      <span className={styles.address}>{network.address}</span>
                    </li>
                  ))}
                </ul>

                <div className={styles.qrRow}>
                  <QRCodeSVG
                    value="https://dtip.vercel.app/alex"
                    size={72}
                    level="M"
                    marginSize={4}
                    fgColor="#1f1b16"
                    bgColor="#ffffff"
                    title="QR code linking to the example dTip profile"
                  />
                  <div>
                    <p>Share your profile</p>
                  </div>
                </div>
              </Card>
              <p className={styles.previewCaption}>Illustrative profile · No payment addresses to copy</p>
            </div>
          </div>

          <div id="demo" className={styles.demo}>
            <div className={styles.demoIntro}>
              <span className={styles.sectionNumber}>01 / A closer look</span>
              <h2>See the link in action</h2>
              <p>A walkthrough of dTip, from your profile to your payment methods.</p>
            </div>
            <video controls preload="none" playsInline poster="/images/dtip-demo-poster.svg" aria-label="dTip product walkthrough" className={styles.video}>
              <source src="https://res.cloudinary.com/dzsl4lu0d/video/upload/v1747585061/iofussmoppylstc5pwjh.mp4" type="video/mp4" />
              Your browser does not support embedded video. <a href="https://res.cloudinary.com/dzsl4lu0d/video/upload/v1747585061/iofussmoppylstc5pwjh.mp4">Watch the dTip walkthrough</a>.
            </video>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="audience-title">
          <div className={styles.sectionIntro}>
            <span className={styles.sectionNumber}>02 / Who uses dTip</span>
            <h2 id="audience-title">For the people<br />behind the link</h2>
            <p>Whatever you do, make it easier for people to find your payment methods.</p>
          </div>
          <ul>
            {audiences.map((audience, index) => (
              <li key={audience.label} className={styles.audience}>
                <span className={styles.audienceNumber} aria-hidden="true">0{index + 1}</span>
                <div><h3>{audience.label}</h3><p>{audience.description}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="benefits-title">
          <div className={styles.sectionIntro}>
            <span className={styles.sectionNumber}>03 / Why dTip</span>
            <h2 id="benefits-title">Less explaining<br />More sharing</h2>
            <p>Your payment details have a home. You just share the link.</p>
            <a className={styles.textAction} href="https://github.com/orgs/LinkTrue/repositories" target="_blank" rel="noopener noreferrer">
              Explore the source <ExternalLink size={16} strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
          <ul className={styles.benefits}>
            {benefits.map((benefit) => (
              <li key={benefit.title}>
                <Check size={18} strokeWidth={1.5} aria-hidden="true" />
                <div><h3>{benefit.title}</h3><p>{benefit.description}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.closing} aria-labelledby="closing-title">
          <div>
            <span className={styles.sectionNumber}>Your next link</span>
            <h2 id="closing-title">Make it a dTip link</h2>
            <p>Bring your payment methods together, then share your profile.</p>
          </div>
          <Button asChild className={styles.primaryAction}>
            <Link href="/start">Claim my dTip link <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" /></Link>
          </Button>
        </section>
      </div>
    </main>
  );
}
