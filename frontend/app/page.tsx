import { existsSync } from "node:fs";
import path from "node:path";
import { MainHome } from "@/components/main-home";

export default function MainPage() {
  const heroImageAvailable = existsSync(
    path.join(process.cwd(), "public", "images", "tweek-hero.png")
  );

  return <MainHome heroImageAvailable={heroImageAvailable} />;
}
