"use client";

import { useRef, useState } from 'react';
import { LuEye } from 'react-icons/lu';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { CertificatePreview, type CertificateDocument } from '@/components/certificate-preview';
import { useLanguage } from '@/lib/language';
import { courseCertificates } from './certifications';
import certificatePreviews from './certificate-previews.json';

const dicodingPreviews: Record<string, Pick<CertificateDocument, 'file' | 'pages' | 'documentCredentialId'>> = certificatePreviews;

// Only the month names that differ.
const months: Record<string, string> = { May: 'Mei', Aug: 'Agu', Oct: 'Okt', Dec: 'Des' };

const featuredCertificates = [
  {
    title: 'Sertifikasi Kompetensi BNSP',
    issuer: 'Badan Nasional Sertifikasi Profesi',
    category: ['Professional certification', 'Sertifikasi profesional'],
    file: '/documents/certifications/bnsp-competency-certificate.pdf',
    pages: [{ src: '/images/certifications/bnsp-competency-certificate.webp', width: 990, height: 1400 }],
  },
  {
    title: 'DBS Foundation Coding Camp Certificate',
    issuer: 'Coding Camp · DBS Foundation',
    category: ['Intensive training', 'Pelatihan intensif'],
    file: '/documents/certifications/dbs-foundation-coding-camp-certificate.pdf',
    pages: [{ src: '/images/certifications/dbs-foundation-coding-camp-certificate.webp', width: 1400, height: 990 }],
  },
  {
    title: 'Certificate of Appreciation: Assistant Public Relations Manager (GDSC UNIKOM)',
    issuer: 'Google Developer Student Clubs · UNIKOM',
    category: ['Community recognition', 'Penghargaan komunitas'],
    file: '/documents/certifications/gdsc-unikom-appreciation-certificate.pdf',
    pages: [{ src: '/images/certifications/gdsc-unikom-appreciation-certificate.webp', width: 1400, height: 788 }],
  },
];

export function CertificationSection() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState<CertificateDocument | null>(null);
  const previewTrigger = useRef<HTMLButtonElement | null>(null);
  const previewDialog = useRef<HTMLDivElement | null>(null);

  const date = (text: string) => t(text, text.replace(/^\w+/, month => months[month] ?? month));

  function openPreview(certificate: CertificateDocument, trigger: HTMLButtonElement) {
    previewTrigger.current = trigger;
    setSelected(certificate);
  }

  return (
    <>
    <section id="certification" className="certification-section container" aria-labelledby="certification-title">
      <div className="head" data-stream=".84 .15 1">
        <h2 id="certification-title">{t('Certification', 'Sertifikasi')}</h2>
        <p>{t('Professional qualifications, community contributions, and learning along the way.', 'Kualifikasi profesional, kontribusi di komunitas, dan proses belajar selama ini.')}</p>
      </div>

      <div className="certificate-grid" data-stream=".62 .17 1">
        {featuredCertificates.map(certificate => (
          <article className="certificate-card pane reveal" key={certificate.file}>
            <div className="certificate-visual"><img {...certificate.pages[0]} alt="" loading="lazy" /></div>
            <div className="certificate-body">
              <p className="eyebrow">{t(certificate.category[0], certificate.category[1])}</p>
              <h3>{certificate.title}</h3>
              <p className="certificate-issuer">{certificate.issuer}</p>
              <button type="button" className="button clear small stretched" onClick={event => openPreview(certificate, event.currentTarget)} aria-haspopup="dialog" aria-label={t(`View ${certificate.title} (PDF preview)`, `Lihat ${certificate.title} (pratinjau PDF)`)}>
                {t('View certificate', 'Lihat sertifikat')} <LuEye size={17} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="course-certificates pane reveal" data-stream=".22 .16 1" aria-labelledby="course-certificates-title">
        <div className="course-certificates-heading">
          <h3 id="course-certificates-title">{t('Various Programming and Machine Learning Class Certificates.', 'Berbagai Sertifikat Kelas Pemrograman dan Machine Learning.')}</h3>
          <span>{courseCertificates.length} {t('certificates', 'sertifikat')}</span>
        </div>
        <ul className="course-certificate-list">
          {courseCertificates.map(certificate => (
            <li className="course-certificate" key={certificate.credentialId}>
              <h4>{certificate.title}</h4>
              <p>Dicoding Indonesia</p>
              <p>{t('Issued', 'Terbit')} {date(certificate.issued)} <span aria-hidden="true">·</span> {certificate.expired ? t('Expired', 'Kedaluwarsa') : t('Expires', 'Berlaku sampai')} {date(certificate.expires)}</p>
              {certificate.skills && <p>{t('Skills', 'Keahlian')}: {certificate.skills.join(', ')}</p>}
              <div className="course-credential">
                <p>{t('Credential ID', 'ID kredensial')} <span>{certificate.credentialId}</span></p>
                <button type="button" className="text-link" aria-haspopup="dialog" onClick={event => openPreview({ ...dicodingPreviews[certificate.credentialId], title: certificate.title, issuer: 'Dicoding Indonesia', credentialId: certificate.credentialId }, event.currentTarget)} aria-label={t(`Show credential for ${certificate.title}, ${certificate.credentialId} (PDF preview)`, `Lihat kredensial ${certificate.title}, ${certificate.credentialId} (pratinjau PDF)`)}>
                  {t('Show credential', 'Lihat kredensial')} <LuEye size={15} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
    <Dialog open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}>
      <DialogContent ref={previewDialog} className="certificate-dialog" tabIndex={-1} onOpenAutoFocus={event => { event.preventDefault(); previewDialog.current?.focus({ preventScroll: true }); }} onCloseAutoFocus={event => { event.preventDefault(); previewTrigger.current?.focus({ preventScroll: true }); }}>
        {selected && <CertificatePreview key={selected.file} certificate={selected} />}
      </DialogContent>
    </Dialog>
    </>
  );
}
