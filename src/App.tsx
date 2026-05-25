import { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import PortfolioGrid from './components/PortfolioGrid';
import MilitaryShowcase from './components/MilitaryShowcase';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import ProjectPage from './components/ProjectPage';

import { getCleanedProjects, getBiographyData } from './portfolio_utils';
import { PortfolioItem, CategoryKey } from './types';

const PROJECTS_DATA = getCleanedProjects() as (PortfolioItem & { category: CategoryKey; shortDesc: string })[];
const BIO_DATA = getBiographyData();

export default function App() {
  // Selected project state for the full-screen dynamic project page
  const [activeProject, setActiveProject] = useState<(PortfolioItem & { category: CategoryKey; shortDesc: string }) | null>(null);

  // Helper to generate normalized URL slugs from project names
  const getSlug = (name: string): string => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
  };

  const [scrollPosition, setScrollPosition] = useState<number>(0);

  // Sync state with URL Hash changes (supports back/forward buttons, direct access links)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/projeto/')) {
        const slug = hash.replace('#/projeto/', '');
        const found = PROJECTS_DATA.find(p => getSlug(p.name) === slug);
        if (found) {
          setActiveProject(found);
          return;
        }
      }
      setActiveProject(null);
    };

    // Initial load sync
    handleHashChange();

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []); // Run code exactly once on mount to establish hash listeners securely

  // Unlock scrolling immediately on mount and ensure no leftovers
  useEffect(() => {
    document.body.style.overflow = 'auto';
    document.documentElement.style.overflow = 'auto';
  }, []);

  // Handle scroll position memory and clean locks on page transitions
  useEffect(() => {
    document.body.style.overflow = 'auto';
    document.documentElement.style.overflow = 'auto';

    if (!activeProject) {
      // If we went back to home, restore the exact scroll position so they don't have to scroll down again
      if (scrollPosition > 0) {
        const t = setTimeout(() => {
          window.scrollTo({ top: scrollPosition, behavior: 'instant' });
        }, 30);
        return () => clearTimeout(t);
      }
    } else {
      // Scroll to top of project page immediately
      window.scrollTo(0, 0);
    }
  }, [activeProject, scrollPosition]);

  const handleProjectSelect = (project: (PortfolioItem & { category: CategoryKey; shortDesc: string }) | null) => {
    if (project) {
      // Remember exactly where they were scrolling
      setScrollPosition(window.scrollY);
      const slug = getSlug(project.name);
      window.location.hash = `#/projeto/${slug}`;
    } else {
      window.location.hash = '';
    }
  };

  const handleBackToHome = () => {
    window.location.hash = '';
  };

  // Filter out military item from list if we render it in dedicated section
  const militaryProject = PROJECTS_DATA.find(p => p.category === 'military');

  return (
    <div className="bg-[#020617] min-h-screen text-slate-100 font-sans selection:bg-indigo-500/20 selection:text-indigo-400 overflow-x-hidden antialiased">
      {/* Dynamic Navigation Header */}
      <Header
        email={BIO_DATA.email}
        phone={BIO_DATA.phone}
      />

      {activeProject ? (
        /* Dynamic Full-Screen Subpage View with high resolution square artwork presentation */
        <div className="pt-24 min-h-[calc(100vh-200px)]">
          <ProjectPage
            project={activeProject}
            onBack={handleBackToHome}
            phone={BIO_DATA.phone}
          />
        </div>
      ) : (
        /* Main Landing Page Flow */
        <>
          {/* Hero Entrance Portal */}
          <Hero
            tagline={BIO_DATA.tagline}
            subtagline={BIO_DATA.subtagline}
            avatar={BIO_DATA.avatar}
            phone={BIO_DATA.phone}
          />

          {/* Main Filter Portfolio Card Grid */}
          <PortfolioGrid
            projects={PROJECTS_DATA}
            onProjectSelect={handleProjectSelect}
          />

          {/* Military Leadership Showcase */}
          <MilitaryShowcase
            militaryData={militaryProject}
          />

          {/* Interactive Contact & WhatsApp Composer Form */}
          <ContactSection
            email={BIO_DATA.email}
            phone={BIO_DATA.phone}
          />
        </>
      )}

      {/* Copyright footer */}
      <Footer
        name={BIO_DATA.name}
      />
    </div>
  );
}
