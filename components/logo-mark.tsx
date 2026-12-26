import type { CSSProperties } from 'react';

/** Outlines of the "R" logo, traced from public/images/logo-r.jpg: silver bowl, folded blue ribbon, silver leg. */
export const logoPieces = [
  'M269 354H782C876 354 951 425 951 516C951 598 876 657 783 657L987 883H884L580 557H785C828 557 849 535 849 503C849 472 828 451 785 451H580L377 455Z',
  'M298 510H478Q494 510 505 521L618 637H508L543 675V745L684 883H545L425 767V637Z',
  'M518 648H628L848 883H735Z',
];

export function LogoMark({ size }: { size?: number }) {
  return (
    <svg className="logo-mark" viewBox="262 347 732 543" aria-hidden="true" style={size ? { width: size } as CSSProperties : undefined}>
      {logoPieces.map((d, i) => <path d={d} key={d} className={i === 1 ? 'logo-ribbon' : undefined} />)}
    </svg>
  );
}
