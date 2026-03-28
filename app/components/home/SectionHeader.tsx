import {AnimatedSection} from './AnimatedSection';
import type {ReactNode} from 'react';
import {cn} from '~/lib/utils';

interface SectionHeaderProps {
  title: string;
  eyebrow?: string;
  description?: ReactNode;
  className?: string;
  eyebrowClassName?: string;
  animation?: 'text' | 'blur';
  centered?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  level?: 1 | 2 | 3 | 4;
}

export function SectionHeader({
  title,
  eyebrow,
  description,
  className = '',
  eyebrowClassName = '',
  animation = 'text',
  centered = true,
  size = 'lg',
  level = 2,
}: SectionHeaderProps) {
  const sizeClasses = {
    sm: 'text-2xl md:text-3xl',
    md: 'text-3xl md:text-4xl',
    lg: 'text-4xl font-bold leading-tight tracking-tight sm:text-5xl',
    xl: 'text-5xl md:text-6xl lg:text-7xl',
  };

  const containerClasses = cn(
    'space-y-3',
    centered ? 'text-center' : 'text-left',
    className,
  );

  const eyebrowClasses = cn(
    'text-sm font-semibold uppercase tracking-[0.3em] text-accent/90',
    eyebrowClassName,
  );

  const Tag =
    level === 1 ? 'h1' : level === 3 ? 'h3' : level === 4 ? 'h4' : 'h2';
  const titleClass = cn(sizeClasses[size], 'font-bold');

  return (
    <div className={containerClasses}>
      {eyebrow && (
        <AnimatedSection animation="blur" className={eyebrowClasses} as="p">
          {eyebrow}
        </AnimatedSection>
      )}

      {animation === 'text' ? (
        <AnimatedSection
          animation={animation}
          by="word"
          className={titleClass}
          as={Tag}
        >
          {title}
        </AnimatedSection>
      ) : (
        <Tag className={titleClass}>{title}</Tag>
      )}

      {description && (
        <AnimatedSection
          animation="blur"
          className="mt-2 text-muted-foreground max-w-2xl mx-auto text-base md:text-lg leading-relaxed"
          as="div"
        >
          {typeof description === 'string' ? (
            <div dangerouslySetInnerHTML={{__html: description}} />
          ) : (
            description
          )}
        </AnimatedSection>
      )}
    </div>
  );
}
