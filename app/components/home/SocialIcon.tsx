import {SocialIcon as ReactSocialIcon} from 'react-social-icons';
import {cn} from '~/lib/utils';

interface SocialIconProps {
  url: string;
  size?: number;
  className?: string;
  bgColor?: string;
  fgColor?: string;
  /** When true, renders icon without anchor tag to avoid nested anchors when used inside another clickable element */
  asChild?: boolean;
}

export function SocialIcon({
  url,
  size = 32,
  className,
  bgColor = 'transparent',
  fgColor = 'white',
  asChild = false,
}: SocialIconProps) {
  return (
    <div className={cn('flex-shrink-0', className)}>
      <ReactSocialIcon
        url={asChild ? undefined : url}
        network={asChild ? getNetworkFromUrl(url) : undefined}
        as={asChild ? 'div' : 'a'}
        style={{width: size, height: size, margin: 0}}
        bgColor={bgColor}
        fgColor={fgColor}
      />
    </div>
  );
}

function getNetworkFromUrl(url: string): string {
  const urlMap: Record<string, string> = {
    'instagram.com': 'instagram',
    'facebook.com': 'facebook',
    'tiktok.com': 'tiktok',
    'twitter.com': 'twitter',
    'x.com': 'twitter',
    'linkedin.com': 'linkedin',
    'youtube.com': 'youtube',
  };

  try {
    const hostname = new URL(url).hostname.replace(/^www\./, '');
    return urlMap[hostname] || 'sharethis';
  } catch {
    return 'sharethis';
  }
}
