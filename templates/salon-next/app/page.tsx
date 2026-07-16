import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Intro } from "./components/Intro";
import { StoryTiles } from "./components/StoryTiles";
import { Words } from "./components/Words";

export default function Page() {
  return (
    <>
      <Header />
      <main className="bg-white">
        <Hero />
        <Words />
        <Intro />
        <StoryTiles />
      </main>
      <Footer />
    </>
  );
}
