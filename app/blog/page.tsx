import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { posts } from "./posts";
import landing from "../page.module.css";
import styles from "./blog.module.css";

export const metadata: Metadata = {
  title: "dTip Blog — Payment links, tips, and wallet addresses",
  description:
    "Practical guides for creators and freelancers on sharing payment links, organizing crypto addresses, and making support easier to find with dTip.",
  alternates: { canonical: "https://dtip.vercel.app/blog" },
  openGraph: {
    title: "dTip Blog — Payment links, tips, and wallet addresses",
    description: "Practical guides to giving your payment methods one home.",
    url: "https://dtip.vercel.app/blog",
    type: "website",
  },
};

export default function BlogPage() {
  return (
    <main className={`${landing.page} ${styles.page}`}>
      <div className={landing.container}>
        <header className={styles.intro}>
          <p className={landing.eyebrow}>The dTip blog</p>
          <h1 className={styles.title}>Less payment confusion.<br />More room for your work.</h1>
          <p className={styles.description}>
            Practical guides to the problems behind sharing payment details,
            and how one dTip link can help.
          </p>
        </header>
        <ul className={styles.posts}>
          {posts.map((post, index) => (
            <li key={post.slug}>
              <article className={styles.post}>
                <p className={styles.category}>
                  <span className={styles.number} aria-hidden="true">0{index + 1} / </span>
                  {post.category}
                </p>
                <div>
                  <h2 className={styles.postTitle}>
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p className={styles.summary}>{post.description}</p>
                  <Link className={landing.textAction} href={`/blog/${post.slug}`} aria-label={`Read article: ${post.title}`}>
                    Read article <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
