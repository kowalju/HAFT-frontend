"use client";

import { useEffect, useState } from "react";
import Hero from "@/components/home/Hero/Hero";
import PatternSection from "@/components/pattern/PatternSection/PatterSection";
import CommunitySection from "@/components/home/CommunitySection/CommunitySection";
import { useAuth } from "@/lib/auth/AuthContext";
import { getPopularPatterns, getRecommendedPatterns, getPatterns, type BasicPatternInfo } from "@/lib/api/patterns";
import { getFeed, toPost } from "@/lib/api/posts";
import type { Pattern } from "@/lib/types/pattern";
import type { Post } from "@/lib/types/post";
import { fullName } from "@/lib/format";

function toCard(p: BasicPatternInfo): Pattern {
  return { id: p.id, title: p.title, author: fullName(p.owner), imageUrl: p.url, liked: p.interactions.myReaction === "LOVE" };
}

export default function Home() {
  const { status } = useAuth();
  const [popular, setPopular] = useState<Pattern[]>([]);
  const [forYou, setForYou] = useState<Pattern[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    if (status === "loading") return;

    getPopularPatterns(0, 4)
      .then((res) => setPopular(res.content.map(toCard)))
      .catch(() => setPopular([]));

    const second = status === "in" ? getRecommendedPatterns(0, 4) : getPatterns(0, 4);
    second
      .then((res) => setForYou(res.content.map(toCard)))
      .catch(() => setForYou([]));

    if (status === "in") {
      getFeed(0, 2)
        .then((res) => setPosts(res.posts.map(toPost)))
        .catch(() => setPosts([]));
    } else {
      setPosts([]);
    }
  }, [status]);

  return (
    <div>
      <Hero />
      <PatternSection tone="light" id="popular" title="Popularne wzory" patterns={popular} href="/gallery" />
      <PatternSection tone="cream" id="intresting"
        title={status === "in" ? "Mogą cię zainteresować" : "Najnowsze wzory"}
        patterns={forYou} href="/gallery" />
      <CommunitySection posts={posts} />
    </div>
  );
}