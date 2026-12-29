import React, { useEffect } from 'react';
import '../styles/landing.css';
import Navbar from '../components/landing/Navbar';
import HeroSection from '../components/landing/HeroSection';
import TrustSection from '../components/landing/TrustSection';
import ServicesSection from '../components/landing/ServicesSection';
import DomainsSection from '../components/landing/DomainsSection';
import GlobalEducationSection from '../components/landing/GlobalEducationSection';
import MentorShowcase from '../components/landing/MentorShowcase';
import HowItWorks from '../components/landing/HowItWorks';
import PrivacySection from '../components/landing/PrivacySection';
import FAQSection from '../components/landing/FAQSection';
import CTASection from '../components/landing/CTASection';
import Footer from '../components/landing/Footer';
import SupportAssistant from '../components/landing/SupportAssistant';

export default function LandingPage({ onOpenAuth }) {
  useEffect(() => {
    const els = document.querySelectorAll('.lp-reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div id="top" className="lp-root">
      <Navbar onOpenAuth={onOpenAuth} />
      <HeroSection onOpenAuth={onOpenAuth} />
      <TrustSection />
      <ServicesSection onOpenAuth={onOpenAuth} />
      <DomainsSection onOpenAuth={onOpenAuth} />
      <GlobalEducationSection onOpenAuth={onOpenAuth} />
      <MentorShowcase onOpenAuth={onOpenAuth} />
      <HowItWorks />
      <PrivacySection />
      <FAQSection />
      <CTASection onOpenAuth={onOpenAuth} />
      <Footer onOpenAuth={onOpenAuth} />
      <SupportAssistant onOpenAuth={onOpenAuth} />
    </div>
  );
}
