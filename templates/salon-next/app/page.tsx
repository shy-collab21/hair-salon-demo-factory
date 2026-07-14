import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Intro } from "./components/Intro";
import { ServiceMenu } from "./components/ServiceMenu";
import { StoryTiles } from "./components/StoryTiles";
import { VisitFeature } from "./components/VisitFeature";

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Intro />
        <ServiceMenu />
        <VisitFeature />
        <StoryTiles />
      </main>
      <Footer />
    </>
  );
}
