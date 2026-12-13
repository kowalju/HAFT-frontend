"use client";

import { useEffect, useState } from "react";
import Hero from "@/components/home/Hero/Hero";
import PatternSection from "@/components/pattern/PatternSection/PatterSection";
import CommunitySection from "@/components/home/CommunitySection/CommunitySection";
import { useAuth } from "@/lib/auth/AuthContext";
import { getPopularPatterns, getRecommendedPatterns, type BasicPatternInfo } from "@/lib/api/patterns";
import { getFeed, toPost } from "@/lib/api/posts";
import type { Pattern } from "@/lib/types/pattern";
import type { Post } from "@/lib/types/post";
import { fullName } from "@/lib/format";
import { demoPatterns, demoPosts, fillWith } from "@/lib/demo-content";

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

    if (status === "in") {
      getRecommendedPatterns(0, 4)
        .then((res) => setForYou(res.content.map(toCard)))
        .catch(() => setForYou([]));

      getFeed(0, 2)
        .then((res) => setPosts(res.posts.map(toPost)))
        .catch(() => setPosts([]));
    } else {
      setForYou([]);
      setPosts([]);
    }
  }, [status]);

  return (
    <div>
      <Hero />
            <PatternSection tone="light" id="popular" title="Popularne wzory"
        patterns={fillWith(popular, demoPatterns, 4)} href="/gallery" />
            {status === "in" && (
        <PatternSection tone="cream" id="intresting"
          title="Mogą cię zainteresować"
          patterns={forYou} href="/gallery" />
      )}
      <CommunitySection posts={fillWith(posts, demoPosts, 2)} />
    </div>
  );
}