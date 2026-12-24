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
import './HomePage.css';

export default function HomePage() {
  const {
    siteContent,
    reels,
    viralVideos,
    testimonials,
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

  const brand = siteContent?.brand || {};

  return (
    <div className="rehman-page">
      <SeoHead
        title={`${brand.name || 'Rehman'} · Short-Form Video Editor`}
        description="Rehman edits Instagram Reels, TikToks and YouTube Shorts for brands, creators and agencies."
      />

      <Navbar brand={brand} onTrack={trackEvent} />

      <main>
        <HeroSection
          brand={brand}
          reels={reels}
          onOpenReelViewer={openReelViewer}
          hero={siteContent?.hero}
          onTrack={trackEvent}
        />

        <MarqueeLogos
          marqueeItems={siteContent?.marqueeItems}
          clientLogos={siteContent?.clientLogos}
        />

        <AboutSection
          brand={brand}
          about={siteContent?.about}
          onOpenIntroModal={(data) => setSplitModalData(data)}
          onTrack={trackEvent}
        />

        <ServicesSection
          brand={brand}
          services={siteContent?.services}
          onTrack={trackEvent}
        />

        <WorkSection
          brand={brand}
          reels={reels}
          selectedNiche={selectedNiche}
          onSelectNiche={selectNiche}
          onOpenReelViewer={openReelViewer}
          onTrack={trackEvent}
        />

        <ViralSection
          viralVideos={viralVideos}
          onOpenReelViewer={openReelViewer}
          onTrack={trackEvent}
        />

        <TestimonialsSection
          testimonials={testimonials}
          onOpenSplitModal={(data) => setSplitModalData(data)}
          onTrack={trackEvent}
        />

        <ProcessSection processSteps={siteContent?.processSteps} onTrack={trackEvent} />

        <PlanBuilder
          brand={brand}
          planBuilder={siteContent?.planBuilder}
          onTrack={trackEvent}
        />

        <FaqContactFooter
          brand={brand}
          faqs={siteContent?.faqs}
          onTrack={trackEvent}
        />
      </main>

      <FloatingWidgets
        brand={brand}
        whatsappBot={siteContent?.whatsappBot}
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
