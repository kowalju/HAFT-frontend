import Image from "next/image";
import styles from "./Hero.module.css";

type HeroStep = {
  id: number;
  label: string;
  icon: string;
};

const steps: HeroStep[] = [
  { id: 1, label: "Wgraj zdjęcie", icon: "/icon-park-outline_picture-one.svg" },
  { id: 2, label: "Dostosuj", icon: "/solar_pallete-2-broken.svg" },
  { id: 3, label: "Haftuj!", icon: "/component.svg" },
];

export default function Hero() {
  return (
    <section className={styles.hero}>
      <p className={styles.title}>
        Zmień swoje zdjęcie w wyjątkowy wzór!
      </p>

      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li key={step.id} className={styles.step}>
            <div className={styles.stepContent}>
              <Image
                src={step.icon}
                alt=""
                width={48}
                height={48}
              />
              <span className={styles.label}>{step.label}</span>
            </div>
            {index < steps.length - 1 && (
              <span className={styles.arrow} aria-hidden="true">
                →
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}