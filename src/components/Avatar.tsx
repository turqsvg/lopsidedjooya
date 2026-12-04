import { avatar } from '@/lib/images';
import { site } from '@content/site';

/** Your profile icon, shown whole at its own proportions. A monogram stands in until it is added. */
export function Avatar({ className = '', decorative = false }: { className?: string; decorative?: boolean }) {
  const alt = decorative ? '' : `${site.alias} profile icon`;
  if (avatar) return <img className={`avatar ${className}`} src={avatar.src} width={avatar.width} height={avatar.height} alt={alt} />;
  return <span className={`avatar monogram ${className}`} {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': alt })}><span aria-hidden>pj</span></span>;
}
