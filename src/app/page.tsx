import { AllPairsButton } from "@/components/beach/AllPairsButton";
import { Beach } from "@/components/beach/Beach";
import { Fireworks } from "@/components/fireworks/Fireworks";
import { Hero } from "@/components/hero/Hero";
import { WishWalk } from "@/components/walk/WishWalk";

export default function Home() {
  return (
    <>
      <Hero />
      <WishWalk />
      <Beach />
      <Fireworks />
      <AllPairsButton />
    </>
  );
}
