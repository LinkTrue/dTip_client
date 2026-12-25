import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { posts } from "../posts";
import landing from "../../page.module.css";
import styles from "../blog.module.css";

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const post = posts.find((post) => post.slug === params.slug);
  if (!post) notFound();

  const url = `https://dtip.vercel.app/blog/${post.slug}`;
  return {
    title: `${post.title} | dTip Blog`,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      url,
    },
  };
}

export default function BlogPostPage({ params }: Props) {
  const post = posts.find((post) => post.slug === params.slug);
  if (!post) notFound();

  return (
    <main className={`${landing.page} ${styles.page}`}>
      <article className={styles.article}>
        <Link href="/blog" className={landing.textAction}>
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" /> All articles
        </Link>
        <header className={styles.articleHeader}>
          <p className={landing.eyebrow}>{post.category}</p>
          <h1 className={styles.title}>{post.title}</h1>
          <p className={styles.description}>{post.description}</p>
        </header>
        <div className={styles.body}>
          {post.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </section>
          ))}
        </div>
        <aside className={styles.cta} aria-labelledby="profile-title">
          <h2 id="profile-title">Give your payment methods one home</h2>
          <p>Bring your payment links and wallet addresses together, then share your dTip profile.</p>
          <Button asChild className={landing.primaryAction}>
            <Link href="/start">Claim my dTip link <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" /></Link>
          </Button>
        </aside>
      </article>
    </main>
  );
}
