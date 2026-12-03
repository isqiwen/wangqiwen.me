import { Posts } from "./posts";
import { getPosts } from "@/utils/server/posts";

export default async function Home() {
  const posts = await getPosts();

  return <Posts posts={posts} />;
}
