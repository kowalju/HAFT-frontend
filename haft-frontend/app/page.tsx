import Button from "@/components/ui/Button/Button";
import PatternCard from "@/components/pattern/PatternCard/PatternCard";
import CommunitySection from "@/components/home/CommunitySection/CommunitySection";
import { pattern, posts } from "@/lib/mock-data";
import PatternSection from "@/components/pattern/PatternSection/PatterSection";
import Hero from "@/components/home/Hero/Hero";
export default function Home() {
  return (
    <div>
      <Hero />
      <PatternSection
        tone="light"
        id="popular"
        title="Popularne wzory"
        patterns={pattern}
        href="/gallery"
      />
      <PatternSection
        tone="cream"
        id="intresting"
        title="Mogą cię zainteresowć"
        patterns={pattern}
        href="/gallery"
      />
      <CommunitySection posts={posts} />
    </div>
    
  );
}
