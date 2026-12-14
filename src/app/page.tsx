import { Hero } from "@/components/launch/Hero";
import { Statement } from "@/components/launch/Statement";
import { Journey } from "@/components/launch/Journey";
import { TapToPay } from "@/components/launch/TapToPay";
import { SideProject } from "@/components/launch/SideProject";
import { Skills } from "@/components/launch/Skills";
import { Contact } from "@/components/launch/Contact";

// One continuous scroll, told like a phone launch.
export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <Journey />
      <TapToPay />
      <SideProject />
      <Skills />
      <Contact />
    </>
  );
}
