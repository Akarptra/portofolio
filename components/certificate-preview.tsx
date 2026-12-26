"use client";

import { useState } from 'react';
import { LuChevronLeft, LuChevronRight, LuDownload } from 'react-icons/lu';
import { DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useLanguage } from '@/lib/language';

export type CertificateDocument = {
  title: string;
  issuer: string;
  credentialId?: string;
  documentCredentialId?: string;
  file: string;
  pages: { src: string; width?: number; height?: number }[];
};

export function CertificatePreview({ certificate }: { certificate: CertificateDocument }) {
  const { t } = useLanguage();
  const [pageIndex, setPageIndex] = useState(0);
  const [imageState, setImageState] = useState<'loading' | 'ready' | 'error'>('loading');
  const page = certificate.pages[pageIndex];

  function changePage(nextIndex: number) {
    setImageState('loading');
    setPageIndex(nextIndex);
  }

  return (
    <>
      <div className="certificate-preview-heading">
        <DialogTitle className="certificate-preview-title">{certificate.title}</DialogTitle>
        <DialogDescription className="certificate-preview-description">
          {certificate.issuer}
          {certificate.credentialId && <span> · {t('Credential ID', 'ID kredensial')} {certificate.credentialId}</span>}
        </DialogDescription>
        {certificate.documentCredentialId && certificate.documentCredentialId !== certificate.credentialId && (
          <p className="certificate-preview-note">{t('Dicoding currently provides an updated PDF for this course, with credential ID', 'Dicoding saat ini menyediakan PDF terbaru untuk kelas ini, dengan ID kredensial')} {certificate.documentCredentialId}.</p>
        )}
      </div>
      <div className="certificate-preview-page" aria-busy={imageState === 'loading'}>
        <img
          key={page.src}
          src={page.src}
          width={page.width}
          height={page.height}
          alt={`${certificate.title}, ${t('page', 'halaman')} ${pageIndex + 1} ${t('of', 'dari')} ${certificate.pages.length}`}
          onLoad={() => setImageState('ready')}
          onError={() => setImageState('error')}
          className={imageState === 'ready' ? 'is-ready' : ''}
        />
        {imageState !== 'ready' && (
          <p className="certificate-preview-status" role="status">
            {imageState === 'loading' ? t('Loading certificate…', 'Memuat sertifikat…') : t('Preview unavailable. You can still download the PDF below.', 'Pratinjau tidak tersedia. PDF tetap bisa diunduh di bawah.')}
          </p>
        )}
      </div>
      <div className="certificate-preview-footer">
        <div className="certificate-page-controls" aria-label={t('Certificate pages', 'Halaman sertifikat')}>
          {certificate.pages.length > 1 && (
            <button type="button" aria-label={t('Previous certificate page', 'Halaman sertifikat sebelumnya')} disabled={pageIndex === 0} onClick={() => changePage(pageIndex - 1)}>
              <LuChevronLeft size={18} aria-hidden="true" />
            </button>
          )}
          <span aria-live="polite">{t('Page', 'Halaman')} {pageIndex + 1} {t('of', 'dari')} {certificate.pages.length}</span>
          {certificate.pages.length > 1 && (
            <button type="button" aria-label={t('Next certificate page', 'Halaman sertifikat berikutnya')} disabled={pageIndex === certificate.pages.length - 1} onClick={() => changePage(pageIndex + 1)}>
              <LuChevronRight size={18} aria-hidden="true" />
            </button>
          )}
        </div>
        <a className="text-link" href={certificate.file} download>
          {t('Download PDF', 'Unduh PDF')} <LuDownload size={16} aria-hidden="true" />
        </a>
      </div>
    </>
  );
}
