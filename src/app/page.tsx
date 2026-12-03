import { connection } from "next/server";
import { getFeaturedCards } from "@/lib/data";
import { Hero } from "@/components/home/Hero";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { FeaturedCards } from "@/components/home/FeaturedCards";
import { WhyUs } from "@/components/home/WhyUs";
import { Testimonials } from "@/components/home/Testimonials";
import { CtaBand } from "@/components/home/CtaBand";

export default async function Home() {
  // Render per request so cards come from the live DB, not a build-time
  // snapshot (the Railway DB isn't reachable during the build).
  await connection();
  const featuredCards = await getFeaturedCards(8);

  return (
    <>
      <Hero />
      <CategoryShowcase />
      <FeaturedCards cards={featuredCards} />
      <WhyUs number={featuredCards.length > 0 ? "04" : "03"} />
      <Testimonials number={featuredCards.length > 0 ? "05" : "04"} />
      <CtaBand />
    </>
  );
}
