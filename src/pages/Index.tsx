import Hero from "@/components/Hero";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import EmergencyFeatures from "@/components/EmergencyFeatures";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <main className="min-h-screen">
      <Hero />
      <Features />
      <HowItWorks />
      <EmergencyFeatures />
      <CTA />
      <Footer />
    </main>
  );
};

export default Index;
