import { FaXTwitter, FaInstagram, FaTiktok, FaFacebookF } from 'react-icons/fa6';
import { SiKofi } from 'react-icons/si';
import { FiArrowUpRight } from 'react-icons/fi';
import { socials } from '@content/site';

const icons = { x: FaXTwitter, instagram: FaInstagram, tiktok: FaTiktok, kofi: SiKofi, facebook: FaFacebookF };

export function Socials({ big = false }: { big?: boolean }) {
  return (
    <ul className={big ? 'social-wall' : 'socials'}>
      {socials.map((s) => {
        const Icon = icons[s.id];
        return (
          <li key={s.id}>
            <a href={s.url} target="_blank" rel="noopener noreferrer me" aria-label={`${s.label}: ${s.handle} (opens in a new tab)`}>
              <Icon aria-hidden className="s-icon" />
              {big && <><span><small>{s.label}</small><b>{s.handle}</b></span><FiArrowUpRight aria-hidden className="s-go" /></>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
