import { useEffect, useState } from 'react';
import './App.css';
import { BrandGallerySection } from './components/BrandGallerySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { MacroCalculator } from './components/MacroCalculator';
import { MembershipSection } from './components/MembershipSection';
import { Navbar } from './components/Navbar';
import { ProgramsSection } from './components/ProgramsSection';
import { TestimonialsAndFaq } from './components/TestimonialsAndFaq';
import { TrainersSection } from './components/TrainersSection';
import { TransformationsSection } from './components/TransformationsSection';
import { TrialFormModal } from './components/TrialFormModal';
import { FALLBACK_OVERVIEW } from './data/fallbackData';

const API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

function App() {
  const [overview, setOverview] = useState(FALLBACK_OVERVIEW);
  const [modalContext, setModalContext] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadOverview() {
      try {
        const res = await fetch(`${API_BASE}/api/overview`);
        if (!res.ok) return;
        const data = await res.json();
        if (active && data?.plans) {
          setOverview({
            ...FALLBACK_OVERVIEW,
            ...data,
            transformations:
              Array.isArray(data.transformations) && data.transformations.length > 0
                ? data.transformations
                : FALLBACK_OVERVIEW.transformations,
          });
        }
      } catch {
        // Fallback overview remains active if API is offline
      }
    }
    loadOverview();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Navbar
        gymName={overview.gymInfo.name}
        onOpenTrial={(interest) => setModalContext({ interest })}
      />
      <main>
        <Hero
          stats={overview.stats}
          onOpenTrial={(interest) => setModalContext({ interest })}
        />
        <ProgramsSection
          programs={overview.programs}
          onBookProgram={(title) => setModalContext({ interest: `Trial Class: ${title}` })}
        />
        <MacroCalculator
          onOpenTrial={(interest) => setModalContext({ interest })}
        />
        <MembershipSection
          plans={overview.plans}
          onSelectPlan={(plan, billingCycle) => setModalContext({ plan, billingCycle })}
        />
        <TrainersSection trainers={overview.trainers} />
        <TransformationsSection
          transformations={overview.transformations}
          onOpenTrial={(interest) => setModalContext({ interest })}
        />
        <BrandGallerySection />
        <TestimonialsAndFaq />
        <ContactSection gymInfo={overview.gymInfo} apiBase={API_BASE} />
      </main>
      <Footer gymInfo={overview.gymInfo} />

      <TrialFormModal
        context={modalContext}
        apiBase={API_BASE}
        onClose={() => setModalContext(null)}
      />
    </>
  );
}

export default App;
