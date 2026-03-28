import {RainbowButton} from '~/components/ui/rainbow-button';
import {SocialIcon} from './SocialIcon';
import {SOCIAL_URLS} from '~/lib/constants/social';

interface SocialIconsProps {
  size?: 'sm' | 'lg';
  showLabels?: boolean;
  className?: string;
}

export function SocialIcons({
  size = 'lg',
  showLabels = true,
  className = '',
}: SocialIconsProps) {
  const iconSize = size === 'lg' ? 32 : 24;
  const buttonSize = size === 'lg' ? 'lg' : 'default';

  const socialLinks = [
    {
      name: 'Instagram',
      url: SOCIAL_URLS.INSTAGRAM,
    },
    {
      name: 'Facebook',
      url: SOCIAL_URLS.FACEBOOK,
    },
    {
      name: 'TikTok',
      url: SOCIAL_URLS.TIKTOK,
    },
  ];

  const containerClasses =
    'flex flex-col sm:grid sm:grid-cols-3 gap-4 max-w-2xl mx-auto';

  return (
    <div className={`${containerClasses} ${className}`}>
      {socialLinks.map((social) => (
        <RainbowButton
          key={social.name}
          asChild
          size={buttonSize}
          className="w-full"
        >
          <a
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-0 font-semibold"
          >
            <SocialIcon url={social.url} size={iconSize} asChild={true} />
            {showLabels && (
              <span className="text-center text-base tracking-wide">
                {social.name}
              </span>
            )}
          </a>
        </RainbowButton>
      ))}
    </div>
  );
}
