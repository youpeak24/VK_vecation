import React from 'react';
import { COMPANY } from '../../data/company';
import { FacebookIcon, InstagramIcon } from '../ui/SocialIcons';

const LINKS = [
  {
    label: 'Instagram',
    href: COMPANY.socials.instagram,
    Icon: InstagramIcon,
    className: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]'
  },
  {
    label: 'Facebook',
    href: COMPANY.socials.facebook,
    Icon: FacebookIcon,
    className: 'bg-[#1877F2]'
  }
];

export const FloatingSocials: React.FC = () => (
  // Sits above the WhatsApp button and shares its vertical centre line
  <div className="fixed bottom-[10.5rem] right-7 z-30 flex flex-col gap-3">
    {LINKS.map(({ label, href, Icon, className }) => (
      <a
        key={label}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`w-12 h-12 text-white rounded-full flex items-center justify-center shadow-xl hover:scale-110 active:scale-95 transition-transform duration-300 ${className}`}
        aria-label={`Follow VK Vacations on ${label}`}
        title={label}
      >
        <Icon className="w-5 h-5" />
      </a>
    ))}
  </div>
);
