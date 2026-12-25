import { useState } from 'react';
import AboutSection from '../../components/AboutSection/AboutSection.jsx';
import FaqContactFooter from '../../components/FaqContactFooter/FaqContactFooter.jsx';
import FloatingWidgets from '../../components/FloatingWidgets/FloatingWidgets.jsx';
import HeroSection from '../../components/HeroSection/HeroSection.jsx';
import MarqueeLogos from '../../components/MarqueeLogos/MarqueeLogos.jsx';
import ReelsViewerModal from '../../components/Modals/ReelsViewerModal.jsx';
import SplitVideoModal from '../../components/Modals/SplitVideoModal.jsx';
import Navbar from '../../components/Navbar/Navbar.jsx';
import PlanBuilder from '../../components/PlanBuilder/PlanBuilder.jsx';
import ProcessSection from '../../components/ProcessSection/ProcessSection.jsx';
import SeoHead from '../../components/SeoHead/SeoHead.jsx';
import ServicesSection from '../../components/ServicesSection/ServicesSection.jsx';
import TestimonialsSection from '../../components/TestimonialsSection/TestimonialsSection.jsx';
import ViralSection from '../../components/ViralSection/ViralSection.jsx';
import WorkSection from '../../components/WorkSection/WorkSection.jsx';
import { useAnalytics } from '../../hooks/useAnalytics.js';
import { usePortfolio } from '../../hooks/usePortfolio.js';
import PageRouteSkeleton from '../../components/Skeleton/PageRouteSkeleton.jsx';
import { cleanPhoneDigits } from '../../utils/whatsapp.js';
import './HomePage.css';

export default function HomePage() {
  const {
    siteContent,
    reels,
    viralVideos,
    testimonials,
    hasFetched,
    error,
    refetch,
    selectedNiche,
    selectNiche,
  } = usePortfolio();
  const { trackEvent } = useAnalytics();

  const [splitModalData, setSplitModalData] = useState(null);
  const [reelViewerState, setReelViewerState] = useState(null);

  const openReelViewer = (clickedReel, customList) => {
    const activeList = Array.isArray(customList) && customList.length > 0 ? customList : reels;
    const foundIdx = activeList.findIndex((r) => r._id === clickedReel?._id);
    setReelViewerState({
      openKey: Date.now(),
      list: activeList,
      initialIndex: foundIdx >= 0 ? foundIdx : 0,
    });
  };

  if (error) {
    return (
      <main className="rehman-page portfolio-status" role="alert">
        <p>{error}</p>
        <button className="btn-primary" onClick={refetch}>Try again</button>
      </main>
    );
  }
  if (!hasFetched) return <PageRouteSkeleton />;

  const { hero, about, services, planBuilder } = siteContent ?? {};
  const brand = siteContent?.brand ?? {};
  const faqs = siteContent?.faqs ?? [];
  const hasPhone = Boolean(cleanPhoneDigits(brand.whatsappNumber));
  const sections = {
    home: true,
    about: Boolean(about?.heading || about?.bio || about?.introVideoUrl || about?.stats?.some((s) => s.value)),
    services: Boolean(services?.items?.some((item) => item.title)),
    work: reels.length > 0,
    testimonials: testimonials.length > 0,
    faq: faqs.some((item) => item?.question && item?.answer),
    plan: hasPhone && Boolean(planBuilder?.niches?.length && planBuilder?.platforms?.length),
    contact: hasPhone || Boolean(brand.email),
  };
  const hasHero = Boolean(hero?.eyebrow || hero?.brandHeadlineBefore || hero?.brandHeadlineHighlight ||
    hero?.brandHeadlineAfter || hero?.brandSubheadline || hero?.gestureServices?.some(Boolean) ||
    hero?.facts?.some((fact) => fact.value) || reels.some((reel) => reel.featuredInHero));

  const hasContent = hasHero || sections.about || sections.services || sections.work ||
    sections.testimonials || sections.faq || sections.contact || viralVideos.length ||
    brand.name || siteContent?.clientLogos?.length || siteContent?.marqueeItems?.length ||
    siteContent?.processSteps?.length;

  if (!hasContent) {
    return <main className="rehman-page portfolio-status">Portfolio coming soon.</main>;
  }

  return (
    <div className="rehman-page" id="home">
      <SeoHead brand={brand} hero={hero} />
      <Navbar brand={brand} sections={sections} onTrack={trackEvent} />

      <main>
        {hasHero && (
          <HeroSection
            brand={brand}
            reels={reels}
            onOpenReelViewer={openReelViewer}
            hero={hero}
            hasPlan={sections.plan}
            onTrack={trackEvent}
          />
        )}

        <MarqueeLogos
          marqueeItems={siteContent?.marqueeItems}
          clientLogos={siteContent?.clientLogos}
        />

        {sections.about && (
          <AboutSection
            brand={brand}
            about={about}
            hasWork={sections.work}
            onOpenIntroModal={(data) => setSplitModalData(data)}
            onTrack={trackEvent}
          />
        )}

        {sections.services && (
          <ServicesSection
            brand={brand}
            services={services}
            onTrack={trackEvent}
          />
        )}

        {sections.work && (
          <WorkSection
            brand={brand}
            reels={reels}
            selectedNiche={selectedNiche}
            onSelectNiche={selectNiche}
            onOpenReelViewer={openReelViewer}
            onTrack={trackEvent}
          />
        )}

        {viralVideos.length > 0 && (
          <ViralSection
            viralVideos={viralVideos}
            onOpenReelViewer={openReelViewer}
            onTrack={trackEvent}
          />
        )}

        {sections.testimonials && (
          <TestimonialsSection
            testimonials={testimonials}
            onOpenSplitModal={(data) => setSplitModalData(data)}
            onTrack={trackEvent}
          />
        )}

        <ProcessSection processSteps={siteContent?.processSteps} onTrack={trackEvent} />

        {sections.plan && (
          <PlanBuilder
            brand={brand}
            planBuilder={planBuilder}
            onTrack={trackEvent}
          />
        )}

        <FaqContactFooter
          brand={brand}
          faqs={faqs}
          hasPlan={sections.plan}
          onTrack={trackEvent}
        />
      </main>

      <FloatingWidgets
        brand={brand}
        whatsappBot={siteContent?.whatsappBot}
        hasPhone={hasPhone}
        onTrack={trackEvent}
      />

      <SplitVideoModal
        modalData={splitModalData}
        brand={brand}
        onClose={() => setSplitModalData(null)}
        onTrack={trackEvent}
      />

      <ReelsViewerModal
        key={reelViewerState?.openKey || 'closed'}
        viewerState={reelViewerState}
        brand={brand}
        onClose={() => setReelViewerState(null)}
        onTrack={trackEvent}
      />
    </div>
  );
}
