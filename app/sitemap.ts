import type { MetadataRoute } from "next";
import { posts } from "./blog/posts";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://dtip.vercel.app" },
    { url: "https://dtip.vercel.app/blog" },
    ...posts.map((post) => ({ url: `https://dtip.vercel.app/blog/${post.slug}` })),
  ];
}
