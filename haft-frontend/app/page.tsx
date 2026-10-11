import Button from "@/components/ui/Button/Button";
import PatternCard from "@/components/pattern/PatternCard/PatternCard";
import { pattern } from "@/lib/mock-data";
import PatternSection from "@/components/pattern/PatternSection/PatterSection";
export default function Home() {
  return (
    <div>"Hello Project"
      <Button variant="normal">Zapisz</Button>
      <Button variant="dismiss">Anuluj</Button>
      <Button variant="logout">WYloguj</Button>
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
    </div>
    
  );
}
