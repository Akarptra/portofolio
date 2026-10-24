"use client";

import { useEffect, useRef, useState } from 'react';
import { LuArrowDown, LuDownload, LuMapPin, LuCpu, LuTerminal } from 'react-icons/lu';

export function ScrollCraftHero({ onExploreWork }: { onExploreWork: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isPortraitActive, setIsPortraitActive] = useState(false);

  useEffect(() => {
    let ticking = false;

    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 1024);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (window.innerWidth <= 1024) return; // disable motion parallax on mobile
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      setMousePos({ x, y });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('resize', checkMobile);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Parallax offsets (disabled on mobile)
  const isScrolledPast = scrollY > 800;
  const portraitParallax = isMobile || isScrolledPast ? 0 : scrollY * 0.12;
  const bgGridParallax = isMobile || isScrolledPast ? 0 : scrollY * 0.05;

  return (
    <section
      ref={containerRef}
      className="sc-hero-root container"
      aria-labelledby="hero-title"
    >
      {/* Layer 0: Ambient Spatial Coordinate Grid & Glow */}
      <div
        className="sc-hero-bg-grid"
        style={{
          transform: isMobile ? 'none' : `translate3d(${mousePos.x * 12}px, ${mousePos.y * 12 + bgGridParallax}px, 0)`,
        }}
        aria-hidden="true"
      >
        <div className="sc-hero-glow" />
        <div className="sc-grid-matrix" />
      </div>

      {/* Layer 1: Left Semantic Content & Copy */}
      <div className="sc-hero-copy">
        <p className="sc-hero-greeting">
          Hi, I’m Raka Putra Pratidina
        </p>

        <h1 id="hero-title" className="sc-hero-heading">
          Engineering <span className="sc-accent-text">autonomous systems</span> and intelligent infrastructure.
        </h1>

        <p className="sc-hero-lead">
          I architect autonomous AI agent flywheels, build evaluated machine learning pipelines,
          and deploy high-throughput edge systems that solve real business problems without fragile bloat.
        </p>

        <div className="sc-hero-actions">
          <button
            className="sc-btn sc-btn-primary"
            onClick={onExploreWork}
          >
            Explore Systems <LuArrowDown size={17} />
          </button>
          <a
            className="sc-btn sc-btn-ghost"
            href="/documents/raka-putra-cv.pdf"
            download
          >
            Download Résumé <LuDownload size={16} />
          </a>
        </div>

        <div className="sc-hero-spec-strip">
          <div className="sc-spec-item">
            <LuMapPin size={14} className="sc-spec-icon" />
            <span>Bandung, Indonesia</span>
          </div>
          <span className="sc-spec-divider">/</span>
          <div className="sc-spec-item">
            <LuCpu size={14} className="sc-spec-icon" />
            <span>Informatics Engineering @ UNIKOM</span>
          </div>
          <span className="sc-spec-divider">/</span>
          <div className="sc-spec-item">
            <LuTerminal size={14} className="sc-spec-icon" />
            <span>Founder @ Akar Poros</span>
          </div>
        </div>
      </div>

      {/* Layer 2: Dimensional Layered Subject Plane */}
      <div className="sc-hero-stage" aria-hidden="true">
        {/* Portrait Main Frame */}
        <div
          className={`sc-portrait-container ${isPortraitActive ? 'is-active' : ''}`}
          onClick={() => setIsPortraitActive(prev => !prev)}
          style={{
            transform: isMobile
              ? 'none'
              : `perspective(1000px) rotateY(${mousePos.x * 4}deg) rotateX(${-mousePos.y * 4}deg) translate3d(0, ${portraitParallax}px, 0)`,
          }}
        >
          <div className="sc-portrait-lens">
            <img
              src="/images/raka.jpg"
              alt="Raka Putra Pratidina"
              width={630}
              height={1120}
              fetchPriority="high"
              className="sc-portrait-img"
            />
            <div className="sc-portrait-scrim" />
            <div className="sc-portrait-edge-light" />

            <div className="sc-portrait-footer">
              <div className="sc-portrait-identity">
                <span className="sc-portrait-name">Raka Putra Pratidina</span>
                <span className="sc-portrait-tagline">AI Systems & ML Engineer</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
