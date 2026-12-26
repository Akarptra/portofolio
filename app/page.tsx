"use client";

import { useState, useEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import { LuArrowUpRight, LuCheck, LuCopy, LuDownload, LuLanguages, LuMail, LuMapPin, LuMenu, LuMoon, LuSun, LuX } from 'react-icons/lu';
import { FaInstagram, FaLinkedinIn, FaThreads } from 'react-icons/fa6';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { projects, type Project } from './projects';
import { projectsInIndonesian } from './projects.id';
import { CertificationSection } from './certification-section';
import { LogoMark } from '@/components/logo-mark';
import { ScrollProgressBar } from '@/components/scroll-progress-bar';
import { ScrollCraftHero } from '@/components/scroll-craft-hero';
import { World } from '@/components/world';
import { toggleLanguage, useLanguage } from '@/lib/language';

/** English, then Indonesian. */
type Pair<T = string> = [T, T];

const skillGroups: { title: Pair; text: Pair; tags: string[] }[] = [
  { title: ['Machine Learning & Neural Architectures', 'Machine Learning & Arsitektur Neural'], text: ['Evaluated NLP sentiment models, recommendation engines, and custom loss functions.', 'Mengevaluasi model sentimen NLP, mesin rekomendasi, dan fungsi loss khusus.'], tags: ['Python', 'TensorFlow', 'Scikit-learn', 'NLP', 'Pandas', 'Bi-LSTM'] },
  { title: ['Autonomous AI Agents & Cloud Infra', 'Agen AI Otonom & Infrastruktur Cloud'], text: ['Multi-agent orchestration flywheels, real-time Discord stream radaring, and resilient Linux ARM64 nodes.', 'Orkestrasi multi-agent, pemantauan stream real-time di Discord, dan node Linux ARM64 yang tangguh.'], tags: ['Hermes Agent', 'Linux ARM64', 'Docker', 'AsyncIO', 'Discord.py', 'Next.js 16'] },
  { title: ['Fullstack & Financial ERP Engines', 'Fullstack & Mesin ERP Keuangan'], text: ['PSAK balanced double-entry accounting ledgers, serverless SQLite, and high-contrast editorial web systems.', 'Buku besar akuntansi double-entry PSAK yang seimbang, SQLite serverless, dan sistem web editorial berkontras tinggi.'], tags: ['TypeScript', 'Prisma ORM', 'SQLite WAL', 'Tailwind CSS', 'Vercel Edge', 'Git'] },
];

const projectImages: Record<string, { src: string; alt: Pair; width: number; height: number }> = {
  akarporos: { src: '/images/akarporos.jpg', alt: ['Akar Poros AI studio brand identity', 'Identitas brand studio AI Akar Poros'], width: 1254, height: 1254 },
  alertflow: { src: '/images/alertflow.jpg', alt: ['AlertFlow stream radar Discord bot', 'Bot Discord AlertFlow untuk memantau stream'], width: 1280, height: 453 },
  finance: { src: '/images/akarporos-finance.jpg', alt: ['Akar Poros Finance PSAK accounting ERP', 'ERP akuntansi PSAK Akar Poros Finance'], width: 1280, height: 800 },
  nutrimood: { src: '/images/nutrimood.png', alt: ['NutriMood web application for personalized meal recommendations', 'Aplikasi web NutriMood untuk rekomendasi makanan personal'], width: 1728, height: 972 },
  uangkukemana: { src: '/images/uangkukemana.webp', alt: ['UangKuKemana home, wallet, and spending analysis screens with sample data', 'Layar beranda, dompet, dan analisis pengeluaran UangKuKemana dengan data contoh'], width: 1280, height: 660 },
  topics: { src: '/images/youtube-topics.webp', alt: ['Map of 6,603 comments: 2,708, 1,103 and 83 in three topics, 2,709 left as noise', 'Peta 6.603 komentar: 2.708, 1.103, dan 83 dalam tiga topik, 2.709 sebagai noise'], width: 1280, height: 660 },
  dibawahpanji: { src: '/images/di-bawah-panji.webp', alt: ['Three frames from the videos: Jing Ke with a dagger, Qin Shi Huang, and a map of the Qin empire', 'Tiga cuplikan video: Jing Ke dengan belati, Qin Shi Huang, dan peta kekaisaran Qin'], width: 1280, height: 660 },
  calisfun: { src: '/images/calisfun.webp', alt: ['CalisFun lesson list, home page, and a counting question', 'Daftar pelajaran, halaman depan, dan soal berhitung CalisFun'], width: 1280, height: 660 },
  ganeshafit: { src: '/images/ganeshafit.webp', alt: ['GaneshaFit dashboard and visitor arrivals page with made-up visitors', 'Beranda dan halaman kedatangan GaneshaFit dengan pengunjung karangan'], width: 1280, height: 660 },
  tfx: { src: '/images/tfx-pipeline.webp', alt: ['The ten pipeline components in order, from ExampleGen to Pusher', 'Sepuluh komponen pipeline berurutan, dari ExampleGen sampai Pusher'], width: 1280, height: 660 },
};

const navigation: { id: string; label: Pair }[] = [
  { id: 'work', label: ['Work', 'Karya'] },
  { id: 'about', label: ['About', 'Tentang'] },
  { id: 'experience', label: ['Experience', 'Pengalaman'] },
  { id: 'certification', label: ['Credentials', 'Sertifikat'] },
];

/** Date, kind, title, organisation, detail, then what was done: one paragraph, or several list items. */
const experience: Pair<string[]>[] = [
  [
    ['Dec 2026 to present', 'Internship', 'Data Analyst Intern - Fullstack & AI Development', 'PT. Medika Antapani', 'Bandung, West Java, Indonesia · On-site', 'Analyzed financial data and traced input errors in purchasing and VAT records', 'Visualized data findings and prepared analysis reports for team follow-up', 'Built a financial ERP using Next.js, NestJS, and Prisma', 'Developed role-based login, dashboards, pharmacy inventory, billing, and financial reports', 'Designed Open API integration, system security, and local LLM planning for internal clinic needs'],
    ['Des 2026 sampai sekarang', 'Magang', 'Data Analyst Intern - Fullstack & AI Development', 'PT. Medika Antapani', 'Bandung, Jawa Barat, Indonesia · On-site', 'Menganalisis data keuangan dan menelusuri kesalahan input pada catatan pembelian dan PPN', 'Memvisualisasikan temuan data dan menyusun laporan analisis untuk ditindaklanjuti tim', 'Membangun ERP keuangan dengan Next.js, NestJS, dan Prisma', 'Mengembangkan login berbasis peran, dashboard, inventaris farmasi, penagihan, dan laporan keuangan', 'Merancang integrasi Open API, keamanan sistem, dan rencana LLM lokal untuk kebutuhan internal klinik'],
  ],
  [
    ['2026 to present', 'Founder & Builder', 'AI Studio & Systems Engineer', 'Akar Poros & AlertFlow', 'Tech Ecosystem', 'Architected autonomous AI agent flywheels, Discord notification engines, and PSAK financial ERP tooling across cloud and edge platforms.'],
    ['2026 sampai sekarang', 'Pendiri & pembuat', 'AI Studio & Systems Engineer', 'Akar Poros & AlertFlow', 'Ekosistem teknologi', 'Merancang alur kerja agen AI otonom, mesin notifikasi Discord, dan perangkat ERP keuangan PSAK di platform cloud dan edge.'],
  ],
  [
    ['Jul to Aug 2025', 'Research practical work', 'Machine Learning Practical Work', 'Badan Riset dan Inovasi Nasional', 'BRIN', 'Developed NLP sentiment models, evaluated their performance, built an interactive dashboard, and co-authored a research report.'],
    ['Jul sampai Agu 2025', 'Kerja praktik riset', 'Kerja Praktik Machine Learning', 'Badan Riset dan Inovasi Nasional', 'BRIN', 'Mengembangkan model sentimen NLP, mengevaluasi performanya, membuat dashboard interaktif, dan ikut menulis laporan riset.'],
  ],
  [
    ['Feb to Jul 2025', 'Intensive cohort', 'Machine Learning Engineer Cohort', 'Coding Camp', 'DBS Foundation', 'Completed six months of data and machine learning training. Led the NutriMood capstone team through planning, collaboration, and delivery.'],
    ['Feb sampai Jul 2025', 'Pelatihan intensif', 'Program Machine Learning Engineer', 'Coding Camp', 'DBS Foundation', 'Menyelesaikan pelatihan data dan machine learning selama enam bulan. Memimpin tim capstone NutriMood dari perencanaan, kolaborasi, sampai proyeknya selesai.'],
  ],
  [
    ['Mar 2023 to Jan 2024', 'Community leadership', 'Assistant Public Relations Manager', 'Google Developer Student Clubs', 'UNIKOM', 'Helped manage community communications and coordinate technology events for the university\'s developer community.'],
    ['Mar 2023 sampai Jan 2024', 'Kepemimpinan komunitas', 'Assistant Public Relations Manager', 'Google Developer Student Clubs', 'UNIKOM', 'Membantu mengelola komunikasi komunitas dan mengoordinasikan acara teknologi untuk komunitas developer di kampus.'],
  ],
];

const email = 'rakario14@gmail.com';

const gmailLink = {
  href: 'https://mail.google.com/mail/?view=cm&fs=1&tf=cm&to=' + email,
  target: '_blank',
  rel: 'noopener noreferrer',
  // On phones Gmail's web link lands on the inbox instead of a new message, so open the mail app there.
  onClick(event: MouseEvent) {
    if (!window.matchMedia('(pointer: coarse)').matches) return;
    event.preventDefault();
    window.location.href = 'mailto:' + email;
  },
};

const socials = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/rakaputrapratidina/', Icon: FaLinkedinIn },
  { name: 'Instagram', href: 'https://www.instagram.com/rputra.p/', Icon: FaInstagram },
  { name: 'Threads', href: 'https://www.threads.com/@rputra.p', Icon: FaThreads },
];

/** Keeps the browser bar on phones in the page's colour. */
function tintBrowser() {
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', document.documentElement.dataset.theme === 'dark' ? '#05070c' : '#f1f4fa');
}

function toggleTheme() {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  tintBrowser();
  try { localStorage.setItem('theme', theme); } catch { /* private mode: the choice lasts for this visit */ }
}

function Tags({ items }: { items: string[] }) {
  return <div className="tags">{items.map(t => <span key={t}>{t}</span>)}</div>;
}

function BrinVisual() {
  const { t } = useLanguage();
  const [slide, setSlide] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setSlide(s => (s + 1) % 2), 6000);
    return () => window.clearInterval(t);
  }, [auto]);

  return (
    <>
      <div className={'brin-slide' + (slide === 0 ? ' is-active' : '')}>
        <img src="/images/brin-dashboard.jpg" alt={t('BRIN autonomous vehicle sentiment dashboard', 'Dashboard sentimen kendaraan otonom BRIN')} width={1280} height={628} loading="lazy" />
      </div>
      <div className={'brin-slide research-data' + (slide === 1 ? ' is-active' : '')}>
        <p>Bi-LSTM + GloVe</p>
        <div className="research-score">89.11<span>%</span></div>
        <p>{t('Test accuracy', 'Akurasi uji')} · GloVe 100d</p>
        <div className="chart-bars" role="img" aria-label={t('Reported accuracy', 'Akurasi di laporan') + ': GloVe 100d 89.11%, 200d 87.66%, 300d 87.66%'}>
          {[['100d', '89.11'], ['200d', '87.66'], ['300d', '87.66']].map(([n, v]) => (
            <div className="chart-row" key={n}>
              <span>{n}</span>
              <div><i style={{ width: v + '%' }} /></div>
              <span>{v}%</span>
            </div>
          ))}
        </div>
      </div>
      <div className="brin-dots" role="group" aria-label={t('BRIN project visuals', 'Gambar proyek BRIN')}>
        {[t('Show dashboard', 'Tampilkan dashboard'), t('Show model accuracy', 'Tampilkan akurasi model')].map((name, i) => (
          <button key={name} aria-label={name} aria-pressed={slide === i} onClick={() => { setSlide(i); setAuto(false); }} />
        ))}
      </div>
    </>
  );
}

export default function Home() {
  const { lang, t } = useLanguage();
  const [selected, setSelected] = useState<Project | null>(null);
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [section, setSection] = useState('');
  const opener = useRef<HTMLElement | null>(null);
  const thumb = useRef<HTMLSpanElement | null>(null);
  const shown = t(projects, projects.map(p => ({ ...p, ...projectsInIndonesian[p.id] })));

  useEffect(() => {
    // The header pulls in once the page has moved.
    function shrink() {
      document.documentElement.toggleAttribute('data-scrolled', window.scrollY > 40);
    }
    const spy = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
      setSection(current => isIntersecting ? target.id : current === target.id ? '' : current);
    }), { rootMargin: '-45% 0px -55% 0px' });

    tintBrowser();
    shrink();
    window.addEventListener('scroll', shrink, { passive: true });
    document.querySelectorAll('main section[id]').forEach(el => spy.observe(el));
    return () => {
      window.removeEventListener('scroll', shrink);
      spy.disconnect();
    };
  }, []);

  useEffect(() => {
    // Slides the highlight under the link of the section on screen.
    const link = thumb.current?.parentElement?.querySelector<HTMLElement>('[aria-current]');
    if (!thumb.current) return;
    thumb.current.style.opacity = link ? '1' : '0';
    if (link) {
      thumb.current.style.width = link.offsetWidth + 'px';
      thumb.current.style.transform = `translateX(${link.offsetLeft}px)`;
    }
  }, [section, lang]);

  useEffect(() => {
    // The saved language is on screen now, so the page can show. See the script in layout.tsx.
    if (document.documentElement.lang === lang) delete document.documentElement.dataset.translating;
  }, [lang]);

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView();
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = 'mailto:' + email;
    }
  }

  return (
    <>
      <ScrollProgressBar />
      <a className="skip-link" href="#main">{t('Skip to content', 'Langsung ke isi')}</a>

      <header className="site-header" onKeyDown={(e) => { if (e.key === 'Escape') setMenu(false) }}>
        <div className={'bar' + (menu ? ' is-open' : '')}>
          <a className="wordmark" href="/" aria-label={t('Raka Putra, home', 'Raka Putra, beranda')} onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }) }}>
            <LogoMark size={40} />
            <span>raka.</span>
          </a>
          <nav id="navigation" className="navigation" aria-label={t('Main navigation', 'Navigasi utama')}>
            <span className="nav-thumb" ref={thumb} aria-hidden="true" />
            {navigation.map(({ id, label }) => (
              <a href={'#' + id} key={id} aria-current={section === id ? 'location' : undefined} onClick={(e) => { e.preventDefault(); scrollTo(id); setMenu(false) }}>{t(...label)}</a>
            ))}
            <a className="menu-contact" href="#contact" onClick={(e) => { e.preventDefault(); scrollTo('contact'); setMenu(false) }}>{t('Let’s talk', 'Hubungi saya')}</a>
          </nav>
          <div className="bar-actions">
            <button className="tool language" aria-label={t('Language: EN. Switch to Indonesian', 'Bahasa: ID. Ganti ke bahasa Inggris')} onClick={toggleLanguage}>
              <LuLanguages size={18} aria-hidden="true" />{lang.toUpperCase()}
            </button>
            <button className="tool" aria-label={t('Switch between light and dark theme', 'Ganti tema terang atau gelap')} onClick={toggleTheme}>
              <LuMoon className="when-light" size={18} aria-hidden="true" />
              <LuSun className="when-dark" size={18} aria-hidden="true" />
            </button>
            <a className="nav-contact button primary small" href="#contact" onClick={(e) => { e.preventDefault(); scrollTo('contact'); setMenu(false) }}>{t('Let’s talk', 'Hubungi saya')}</a>
            <button className="tool mobile-menu" aria-label={menu ? t('Close navigation', 'Tutup menu') : t('Open navigation', 'Buka menu')} aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(!menu)}>
              {menu ? <LuX size={20} aria-hidden="true" /> : <LuMenu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <div className="landing">
        <World />
        <main id="main">
          <ScrollCraftHero onExploreWork={() => scrollTo('work')} />

          <div className="credibility pane container">
            <p>{t('Learned and built with', 'Belajar dan berkarya bersama')}</p>
            <div className="org"><strong>BRIN</strong><span>{t('Research & innovation', 'Riset & inovasi')}</span></div>
            <div className="org"><strong>Coding Camp</strong><span>{t('Powered by DBS Foundation', 'Didukung DBS Foundation')}</span></div>
            <div className="org"><strong>Google Developer Student Clubs</strong><span>UNIKOM</span></div>
          </div>

          <section id="work" className="work-section container" aria-labelledby="work-title">
            <div className="head" data-stream=".85 .14 1">
              <h2 id="work-title">{t('From experiments to working products.', 'Dari eksperimen sampai jadi produk.')}</h2>
              <p>{t('Production systems, applied machine learning, and active digital products.', 'Sistem produksi, machine learning terapan, dan produk digital yang aktif.')}</p>
            </div>

            <div className="featured-grid" data-stream=".34 .17 1">
              {shown.slice(0, 11).map(p => (
                <article className="project-card pane reveal" key={p.id}>
                  <div className={'project-visual ' + p.id + '-visual'}>
                    {projectImages[p.id] ? <img {...projectImages[p.id]} alt={t(...projectImages[p.id].alt)} loading="lazy" /> : <BrinVisual />}
                    {p.badge && <span className="project-badge">{p.badge}</span>}
                  </div>
                  <div className="project-body">
                    <p className="eyebrow">{p.category}</p>
                    <h3>{p.title}</h3>
                    <p className="project-summary">{p.summary}</p>
                    <Tags items={p.stack.slice(0, 3)} />
                    <div className="project-footer">
                      <button className="button clear small stretched" aria-label={t('View case study', 'Lihat studi kasus') + ': ' + p.title} aria-haspopup="dialog" onClick={() => setSelected(p)}>{t('View case study', 'Lihat studi kasus')}</button>
                      {p.link && (
                        <a className="text-link" href={p.link} target="_blank" rel="noopener noreferrer">
                          {p.linkLabel || t('Visit project', 'Buka proyek')} <LuArrowUpRight size={15} aria-hidden="true" />
                        </a>
                      )}
                      {p.secondaryLink && (
                        <a className="text-link" href={p.secondaryLink} target="_blank" rel="noopener noreferrer">
                          {p.secondaryLinkLabel || t('Visit project', 'Buka proyek')} <LuArrowUpRight size={15} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="head head-small" data-stream=".80 .16 1">
              <h3>{t('Beyond the notebook.', 'Di luar notebook.')}</h3>
              <p>{t('Independent builds in AI, cloud, and automation.', 'Proyek mandiri di bidang AI, cloud, dan otomasi.')}</p>
            </div>
            <div className="systems-panel pane reveal">
              {shown.slice(11, 14).map(p => (
                <article key={p.id}>
                  <p className="eyebrow">{p.category}</p>
                  <h4>{p.title}</h4>
                  <p>{p.summary}</p>
                  <p className="mini-stack">{p.stack.slice(0, 3).join(', ')}</p>
                  <button className="button clear small stretched" aria-haspopup="dialog" aria-label={t('Explore the build', 'Lihat proyeknya') + ': ' + p.title} onClick={() => setSelected(p)}>{t('Explore the build', 'Lihat proyeknya')}</button>
                </article>
              ))}
            </div>

            <div className="head head-small" data-stream=".72 .15 1">
              <h3>{t('More from the workbench', 'Proyek lainnya')}</h3>
              <p>{t('Coursework and personal builds.', 'Tugas kuliah dan proyek pribadi.')}</p>
            </div>
            <div className="more-work pane reveal">
              {shown.slice(14).map(p => (
                <button className="work-row" key={p.id} aria-haspopup="dialog" onClick={() => setSelected(p)}>
                  <span className="work-row-title">{p.title}</span>
                  <span className="work-row-note">{p.category}</span>
                  <span className="work-row-note work-row-stack">{p.stack.slice(1, 3).join(', ')}</span>
                  <span className="button clear small">{t('Open', 'Buka')}</span>
                </button>
              ))}
            </div>
          </section>

          <section id="about" className="about-section container" aria-labelledby="about-title">
            <div className="head" data-stream=".84 .14 1">
              <h2 id="about-title">{t('Curious by nature. Builder by choice.', 'Selalu penasaran. Memilih untuk membangun.')}</h2>
              <p className="about-location"><LuMapPin size={18} aria-hidden="true" />{t('Based in Bandung, Indonesia', 'Berdomisili di Bandung, Indonesia')}</p>
            </div>
            <div className="about-panel pane reveal">
              <div className="about-portrait"><img src="/images/raka.jpg" alt="Raka Putra Pratidina" width={630} height={1120} loading="lazy" /></div>
              <div className="about-copy">
                <p>{t(
                  <>I’m <strong>Raka Putra Pratidina</strong>, an Informatics Engineering student at Universitas Komputer Indonesia. My work connects applied machine learning, autonomous systems, and scalable full-stack products.</>,
                  <>Saya <strong>Raka Putra Pratidina</strong>, mahasiswa Teknik Informatika di Universitas Komputer Indonesia. Pekerjaan saya menghubungkan machine learning terapan, sistem otonom, dan produk full-stack yang skalabel.</>
                )}</p>
                <p>{t(
                  <>I founded <strong>Akar Poros</strong> to engineer autonomous agent flywheels and high-performance digital platforms, built <strong>AlertFlow</strong> for sub-10s creator notifications on Discord, and am currently developing <strong>Finance</strong> (a modern PSAK double-entry accounting engine &amp; ERP). I’ve also conducted NLP sentiment research at BRIN and led food recommendation systems.</>,
                  <>Saya mendirikan <strong>Akar Poros</strong> untuk membangun alur kerja agen otonom dan platform digital berperforma tinggi, membuat <strong>AlertFlow</strong> untuk notifikasi kreator di Discord dalam waktu kurang dari 10 detik, dan sedang mengembangkan <strong>Finance</strong> (mesin akuntansi double-entry PSAK modern &amp; ERP). Saya juga pernah meneliti sentimen dengan NLP di BRIN dan memimpin pengembangan sistem rekomendasi makanan.</>
                )}</p>
              </div>
            </div>
            <p className="about-statement" data-stream=".90 .10 .8"><span>{t('I like understanding the whole system. Then making it work, one piece at a time.', 'Saya suka memahami sistem secara utuh. Lalu membuatnya berjalan, bagian demi bagian.')}</span></p>
            <div className="skill-grid pane reveal" data-stream=".40 .17 1">
              {skillGroups.map(({ title, text, tags }) => (
                <div key={title[0]}>
                  <h3>{t(...title)}</h3>
                  <p>{t(...text)}</p>
                  <Tags items={tags} />
                </div>
              ))}
            </div>
          </section>

          <section id="experience" className="experience-section container" aria-labelledby="experience-title">
            <div className="experience-intro">
              <h2 id="experience-title">{t('Learning by doing the work.', 'Belajar dengan langsung mengerjakan.')}</h2>
              <div className="education">
                <p>{t('Education', 'Pendidikan')}</p>
                <h3>{t('Informatics Engineering', 'Teknik Informatika')}</h3>
                <p>Universitas Komputer Indonesia</p>
                <p>{t('2022 to present · GPA 3.83 / 4.00', '2022 sampai sekarang · IPK 3.83 / 4.00')}</p>
              </div>
              <a className="button clear" href="/documents/raka-putra-cv.pdf" download><LuDownload size={17} aria-hidden="true" />{t('Get the full resume', 'Unduh resume lengkap')}</a>
            </div>
            <div className="timeline-panel pane reveal" data-stream=".78 .15 1">
              <div className="timeline">
                {experience.map(pair => {
                  const [date, kind, title, org, detail, ...points] = t(...pair);
                  return (
                    <article key={org}>
                      <div className="timeline-meta"><span>{date}</span><span>{kind}</span></div>
                      <h3>{title}</h3>
                      <p className="timeline-org">{org}<span>{detail}</span></p>
                      {points.length > 1 ? <ul>{points.map(point => <li key={point}>{point}</li>)}</ul> : <p>{points[0]}</p>}
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          <CertificationSection />

          <section id="contact" className="contact-section container" aria-labelledby="contact-title">
            <div className="contact-face pane reveal" data-stream=".5 .11 1" data-clear><img src="/images/raka-cutout.webp" alt="Raka Putra Pratidina" width={400} height={400} loading="lazy" /></div>
            <div className="contact-copy" data-stream=".5 .10 .3">
              <p className="availability"><span />{t('Open to high-impact opportunities', 'Terbuka untuk peluang yang berdampak besar')}</p>
              <h2 id="contact-title">{t('Have a system in mind?', 'Punya ide sistem?')}<br />{t('Let’s engineer it.', 'Ayo kita bangun.')}</h2>
              <p className="contact-lead">{t('I’m open to opportunities in autonomous systems, machine learning engineering, and scalable backend infrastructure. Let’s start a conversation.', 'Saya terbuka untuk peluang di bidang sistem otonom, machine learning engineering, dan infrastruktur backend yang skalabel. Mari mulai dari obrolan.')}</p>
              <div className="contact-links">
                <a className="button primary" {...gmailLink}><LuMail size={18} aria-hidden="true" />{t('Say hello', 'Kirim email')}</a>
                <button className="button clear" onClick={copyEmail} aria-live="polite">
                  {copied ? <><LuCheck size={17} aria-hidden="true" />{t('Copied', 'Tersalin')}</> : <><LuCopy size={17} aria-hidden="true" />{t('Copy email', 'Salin email')}</>}
                </button>
              </div>
              <div className="socials">
                {socials.map(({ name, href, Icon }) => (
                  <a className="button clear small" href={href} key={name} target="_blank" rel="noopener noreferrer"><Icon size={16} aria-hidden="true" />{name}</a>
                ))}
              </div>
            </div>
          </section>
        </main>

        <footer className="site-footer pane container" data-stream=".5 .12 1">
          <div className="footer-brand">
            <span className="wordmark"><LogoMark size={40} />raka.</span>
            <p>{t('AI Systems & ML Engineer in Bandung, Indonesia.', 'AI Systems & ML Engineer di Bandung, Indonesia.')}</p>
          </div>
          <nav aria-label="Footer">
            <h2>{t('Pages', 'Halaman')}</h2>
            {navigation.map(({ id, label }) => <a href={'#' + id} key={id} onClick={(e) => { e.preventDefault(); scrollTo(id) }}>{t(...label)}</a>)}
          </nav>
          <div>
            <h2>{t('Contact', 'Kontak')}</h2>
            <a {...gmailLink}>{email}</a>
            <a href="/documents/raka-putra-cv.pdf" download>{t('Download Resume', 'Unduh Resume')}</a>
          </div>
          <div className="footer-end">
            <span>© {new Date().getFullYear()} Raka Putra Pratidina</span>
            <a className="back-to-top" href="/" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }) }}>{t('Back to top', 'Kembali ke atas')}</a>
          </div>
        </footer>
      </div>
      <Dialog open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}>
        <DialogContent className="case-dialog" onOpenAutoFocus={() => { opener.current = document.activeElement as HTMLElement; }} onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus({ preventScroll: true }); }}>
          {selected && (
            <>
              <p className="eyebrow">{selected.category}</p>
              <DialogTitle className="case-title">{selected.title}</DialogTitle>
              <DialogDescription className="case-description">{selected.summary}</DialogDescription>
              <p className="case-role">{selected.role}</p>
              <ol className="case-flow" aria-label={t('Project workflow', 'Alur kerja proyek')}>
                {selected.flow.map((s, i) => <li key={s} style={{ '--i': i } as CSSProperties}>{s}</li>)}
              </ol>
              {[
                [t('The problem', 'Masalahnya'), selected.problem],
                [t('My contribution', 'Kontribusi saya'), selected.approach],
                [t('The outcome', 'Hasilnya'), selected.outcome]
              ].map(([title, text]) => (
                <div className="case-section" key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
              {selected.note && <p className="case-note">{selected.note}</p>}
              <Tags items={selected.stack} />
              <div className="case-actions">
                {selected.link && (
                  <a className="button primary" href={selected.link} target="_blank" rel="noopener noreferrer">
                    {selected.linkLabel || t('Visit project', 'Buka proyek')} <LuArrowUpRight size={17} aria-hidden="true" />
                  </a>
                )}
                {selected.secondaryLink && (
                  <a className="button clear" href={selected.secondaryLink} target="_blank" rel="noopener noreferrer">
                    {selected.secondaryLinkLabel || t('Visit project', 'Buka proyek')} <LuArrowUpRight size={17} aria-hidden="true" />
                  </a>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
