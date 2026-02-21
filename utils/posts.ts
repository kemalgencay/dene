import { join } from "$std/path/mod.ts";
import { extractYaml } from "jsr:@std/front-matter@1.0.9";

export interface Post {
  slug: string;
  title: string;
  publishedAt: Date;
  content: string;
  snippet: string;
}

export async function getPosts(): Promise<Post[]> {
  const files = Deno.readDir("./posts");
  const promises = [];
  for await (const file of files) {
    const slug = file.name.replace(".md", "");
    promises.push(getPost(slug));
  }
  const posts = await Promise.all(promises) as Post[];
  posts.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
  return posts;
}

export async function getPost(slug: string): Promise<Post | null> {
  const text = await Deno.readTextFile(join("./posts", `${slug}.md`));
  const { attrs, body } = extractYaml(text);
  return {
    slug,
    title: attrs.title,
    publishedAt: new Date(attrs.published_At),
    content: body,
    snippet: attrs.snippet,
  };
}
