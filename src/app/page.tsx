import { Categories } from "@/components/Categories";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { Products } from "@/components/Products";
import { Promo } from "@/components/Promo";
import { ShopProvider } from "@/components/ShopProvider";
import { Store } from "@/components/Store";
import { WhyUs } from "@/components/WhyUs";

export default function Home() {
  return (
    <ShopProvider>
      <Header />
      <main id="main">
        <Hero />
        <Intro />
        <Categories />
        <Products />
        <Promo />
        <WhyUs />
        <Store />
        <Contact />
      </main>
      <Footer />
    </ShopProvider>
  );
}
