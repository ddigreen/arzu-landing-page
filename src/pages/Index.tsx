import Header from "@/components/Header";
import HeroSlider from "@/components/HeroSlider";
import AboutSection from "@/components/AboutSection";
import ProductionTimeline from "@/components/ProductionTimeline";
import EventCalculator from "@/components/EventCalculator";
import ScrollProgress from "@/components/ScrollProgress";
import StrategySection from "@/components/StrategySection";
import ProductsSection from "@/components/ProductsSection";
import RecipesSection from "@/components/RecipesSection";
import PartnersSection from "@/components/PartnersSection";
import ContactSection from "@/components/ContactSection";
import StoreMapSection from "@/components/StoreMapSection";
import CertificatesSection from "@/components/CertificatesSection";
import WhatsAppButton from "@/components/WhatsAppButton";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import AnimatedSection from "@/components/AnimatedSection";
import ParallaxSection from "@/components/ParallaxSection";
import parallaxWheat1 from "@/assets/optimized/parallax-wheat-1-1920.webp";
import parallaxWheat2 from "@/assets/optimized/parallax-wheat-2-1920.webp";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <ScrollProgress />
      <Header />
      <main>
        <HeroSlider />
        <AnimatedSection>
          <AboutSection />
        </AnimatedSection>
        <ProductionTimeline />
        <ParallaxSection image={parallaxWheat1}>
          <AnimatedSection>
            <StrategySection />
          </AnimatedSection>
        </ParallaxSection>
        <AnimatedSection>
          <ProductsSection />
        </AnimatedSection>
        <AnimatedSection>
          <RecipesSection />
        </AnimatedSection>
        <AnimatedSection>
          <StoreMapSection />
        </AnimatedSection>
        <AnimatedSection>
          <CertificatesSection />
        </AnimatedSection>
        <EventCalculator />
        <AnimatedSection>
          <PartnersSection />
        </AnimatedSection>
        <ParallaxSection image={parallaxWheat2}>
          <AnimatedSection>
            <ContactSection />
          </AnimatedSection>
        </ParallaxSection>
      </main>
      <Footer />
      <WhatsAppButton />
      <ScrollToTop />
    </div>
  );
};

export default Index;
