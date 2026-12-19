import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Reveal } from "@/components/site/reveal";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site min-h-dvh overflow-x-clip">
      <Header />
      <main>{children}</main>
      <Footer />
      <Reveal />
    </div>
  );
}
