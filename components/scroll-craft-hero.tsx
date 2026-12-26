"use client";

import type { CSSProperties } from 'react';
import { LuArrowDown, LuDownload } from 'react-icons/lu';
import { LogoMark } from '@/components/logo-mark';
import { useLanguage } from '@/lib/language';

export function ScrollCraftHero({ onExploreWork }: { onExploreWork: () => void }) {
  const { t } = useLanguage();
  const headline = t('Engineering autonomous systems and intelligent infrastructure.', 'Membangun sistem otonom dan infrastruktur cerdas.').split(' ');
  return (
    <section className="hero container" aria-labelledby="hero-title">
      <div className="hero-mark" data-mark data-stream=".78 .19 1" aria-hidden="true"><LogoMark /></div>

      <div className="hero-copy">
        <p className="hero-greeting">{t('Hi, I’m Raka Putra Pratidina', 'Halo, saya Raka Putra Pratidina')}</p>
        <h1 id="hero-title">
          {headline.map((word, i) => (
            <span key={word}><span className="word" style={{ '--i': i } as CSSProperties}>{word}</span> </span>
          ))}
        </h1>
        <p className="hero-lead">
          {t(
            'I architect autonomous AI agent flywheels, build evaluated machine learning pipelines, and deploy high-throughput edge systems that solve real business problems without fragile bloat.',
            'Saya merancang alur kerja agen AI otonom, membangun pipeline machine learning yang sudah dievaluasi, dan menjalankan sistem edge dengan throughput tinggi untuk masalah bisnis nyata, tanpa kerumitan yang rapuh.'
          )}
        </p>
        <div className="hero-actions">
          <button className="button primary" onClick={onExploreWork}>
            {t('Explore Systems', 'Lihat Karya')} <LuArrowDown size={17} aria-hidden="true" />
          </button>
          <a className="button clear" href="/documents/raka-putra-cv.pdf" download>
            <LuDownload size={17} aria-hidden="true" />{t('Download Resume', 'Unduh Resume')}
          </a>
        </div>
      </div>

      <div className="hero-dock pane" data-stream=".77 .16 1">
        <p className="hero-role">
          <img src="/images/raka.jpg" alt="" width={630} height={1120} fetchPriority="high" />
          AI Systems &amp; ML Engineer
        </p>
        <ul>
          <li>{t('Founder', 'Pendiri')} @ Akar Poros</li>
          <li>{t('Informatics Engineering', 'Teknik Informatika')} @ UNIKOM</li>
          <li>Bandung, Indonesia</li>
        </ul>
      </div>
    </section>
  );
}