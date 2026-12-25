import assert from "node:assert/strict";
import { test } from "node:test";
import { posts } from "../app/blog/posts.ts";

test("blog posts have unique URL-safe slugs and distinct search descriptions", () => {
  assert.ok(posts.length > 0);
  assert.equal(new Set(posts.map((post) => post.slug)).size, posts.length);
  assert.equal(new Set(posts.map((post) => post.title)).size, posts.length);
  assert.equal(new Set(posts.map((post) => post.description)).size, posts.length);
  for (const post of posts) {
    assert.match(post.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(post.title && post.description && post.category);
    assert.ok(post.sections.length > 0, `${post.slug} needs article content`);
    assert.equal(new Set(post.sections.map((section) => section.heading)).size, post.sections.length);
    for (const section of post.sections) {
      assert.ok(section.heading && section.paragraphs.length > 0);
      assert.ok(section.paragraphs.every((paragraph) => paragraph.trim().length > 0));
    }
  }
});
