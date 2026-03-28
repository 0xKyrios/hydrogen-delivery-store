import {type CSSProperties} from 'react';
import {Toaster as Sonner} from 'sonner';

import {
  AlertTriangle,
  CheckCircle,
  Info,
  XCircle,
} from '~/components/icons/lucide';
import {cn} from '~/lib/utils';
import {SITE} from '~/lib/config/site';

type ToasterProps = React.ComponentProps<typeof Sonner>;
type ToastOptions = NonNullable<ToasterProps['toastOptions']>;
type ToastClassNames = NonNullable<ToastOptions['classNames']>;
type ToastIcons = NonNullable<ToasterProps['icons']>;

const TOASTER_CLASSNAME = 'toaster group pointer-events-none';
const TOAST_ROOT_CLASS = `${SITE.branding.cssPrefix}-toast`;
const TOAST_BASE_STYLE: CSSProperties = {color: 'var(--color-foreground)'};

const pfx = SITE.branding.cssPrefix;

const TOAST_CLASSNAMES: ToastClassNames = {
  toast: TOAST_ROOT_CLASS,
  success: `${pfx}-toast-success`,
  error: `${pfx}-toast-error`,
  warning: `${pfx}-toast-warning`,
  info: `${pfx}-toast-info`,
  description: `${pfx}-toast-description`,
  actionButton: `${pfx}-toast-action`,
  cancelButton: `${pfx}-toast-cancel`,
};

const BASE_ICONS: ToastIcons = {
  success: (
    <CheckCircle
      className="h-5 w-5 text-[var(--color-success)]"
      aria-hidden="true"
    />
  ),
  error: (
    <XCircle
      className="h-5 w-5 text-[var(--color-primary)]"
      aria-hidden="true"
    />
  ),
  warning: (
    <AlertTriangle
      className="h-5 w-5 text-[var(--color-accent)]"
      aria-hidden="true"
    />
  ),
  info: (
    <Info
      className="h-5 w-5 text-[var(--color-secondary)]"
      aria-hidden="true"
    />
  ),
};

function mergeClassNames(overrides?: ToastClassNames): ToastClassNames {
  if (!overrides) return TOAST_CLASSNAMES;

  const merged: ToastClassNames = {...TOAST_CLASSNAMES};
  for (const key of Object.keys(overrides) as Array<keyof ToastClassNames>) {
    merged[key] = cn(TOAST_CLASSNAMES[key], overrides[key]);
  }
  return merged;
}

function mergeToastOptions(options?: ToastOptions): ToastOptions {
  return {
    ...options,
    className: cn(TOAST_ROOT_CLASS, options?.className),
    classNames: mergeClassNames(options?.classNames),
    style: {...TOAST_BASE_STYLE, ...options?.style},
  };
}

function Toaster({
  className,
  toastOptions,
  richColors = true,
  closeButton = true,
  gap = 8,
  icons,
  ...props
}: ToasterProps): React.ReactElement {
  return (
    <Sonner
      theme="light"
      className={cn(TOASTER_CLASSNAME, className)}
      position="top-center"
      richColors={richColors}
      closeButton={closeButton}
      gap={gap}
      icons={icons ? {...BASE_ICONS, ...icons} : BASE_ICONS}
      toastOptions={mergeToastOptions(toastOptions)}
      {...props}
    />
  );
}

export {Toaster};
