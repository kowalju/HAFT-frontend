import Button from "@/components/ui/Button/Button";
import PatternCard from "@/components/pattern/PatternCard/PatternCard";
import { pattern } from "@/lib/mock-data";

export default function Home() {
  return (
    <div>"Hello Project"
      <Button variant="normal">Zapisz</Button>
      <Button variant="dismiss">Anuluj</Button>
      <Button variant="logout">WYloguj</Button>
      <PatternCard pattern={pattern[1]} />
    </div>
    
  );
}
