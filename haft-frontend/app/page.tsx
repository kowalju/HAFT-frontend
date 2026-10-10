import Image from "next/image";
import Button from "@/components/ui/Button/Button";

export default function Home() {
  return (
    <div>"Hello Project"
      <Button variant="normal">Zapisz</Button>
      <Button variant="dismiss">Anuluj</Button>
      <Button variant="logout">WYloguj</Button>
    </div>
    
  );
}
