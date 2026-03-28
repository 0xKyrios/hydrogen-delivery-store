import type {Config} from 'tailwindcss';

const withOpacityValue = (variableName: string) => {
  return ({opacityValue}: {opacityValue?: string}) => {
    if (opacityValue !== undefined) {
      return `rgb(var(${variableName}) / ${opacityValue})`;
    }

    return `rgb(var(${variableName}))`;
  };
};

const semanticColor = (token: string) => withOpacityValue(`--${token}-rgb`);

const flatColorTokens = [
  'border',
  'input',
  'ring',
  'background',
  'foreground',
] as const;

const flatSemanticColors = flatColorTokens.reduce<
  Record<string, ReturnType<typeof semanticColor>>
>((acc, token) => {
  acc[token] = semanticColor(token);
  return acc;
}, {});

const buildColorPair = (name: string) => ({
  DEFAULT: semanticColor(name),
  foreground: semanticColor(`${name}-foreground`),
});

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Lato', 'system-ui', 'sans-serif'],
        serif: ['Lora', 'Georgia', 'serif'],
      },
      colors: {
        ...flatSemanticColors,
        brand: {
          beige: 'var(--color-brand-beige)',
          'beige-strong': 'var(--color-brand-beige-strong)',
        },
        surface: {
          50: semanticColor('surface-50'),
          100: semanticColor('surface-100'),
          200: semanticColor('surface-200'),
        },
        gray: {
          400: semanticColor('gray-400'),
        },
        primary: buildColorPair('primary'),
        secondary: buildColorPair('secondary'),
        success: buildColorPair('success'),
        error: buildColorPair('error'),
        destructive: buildColorPair('destructive'),
        muted: buildColorPair('muted'),
        accent: buildColorPair('accent'),
        popover: buildColorPair('popover'),
        card: buildColorPair('card'),
        toast: {
          success: 'var(--color-accent)',
          error: 'var(--color-primary)',
          warning: 'var(--color-secondary)',
          info: 'var(--color-foreground)',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      spacing: {
        // Layout dimensions from existing CSS variables
        'aside-width': '400px',
        'header-height': '64px',
        'cart-summary-height': '250px',
        'cart-summary-height-with-discount': '300px',
        'grid-item': '355px',
        15: '3.75rem',
      },
      height: {
        'aside-width': '400px',
        'header-height': '64px',
        'cart-summary-height': '250px',
        'cart-summary-height-with-discount': '300px',
        15: '3.75rem',
      },
      width: {
        'aside-width': '400px',
        'grid-item': '355px',
      },
      maxWidth: {
        'grid-item': '355px',
      },
      zIndex: {
        base: '1',
        dropdown: '10',
        modal: '50',
        toast: '60',
        tooltip: '70',
        critical: '100',
      },
      keyframes: {
        'accordion-down': {
          from: {height: '0'},
          to: {height: 'var(--radix-accordion-content-height)'},
        },
        'accordion-up': {
          from: {height: 'var(--radix-accordion-content-height)'},
          to: {height: '0'},
        },
        shine: {
          '0%': {backgroundPosition: '0% 50%'},
          '50%': {backgroundPosition: '100% 50%'},
          '100%': {backgroundPosition: '0% 50%'},
        },
        marquee: {
          from: {transform: 'translateX(0)'},
          to: {transform: 'translateX(calc(-100% - var(--gap, 2rem)))'},
        },
        'marquee-vertical': {
          from: {transform: 'translateY(0)'},
          to: {transform: 'translateY(calc(-100% - var(--gap, 2rem)))'},
        },
        'slow-zoom': {
          '0%': {transform: 'scale(1)'},
          '100%': {transform: 'scale(1.1)'},
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        shine: 'shine var(--duration) linear infinite',
        marquee: 'marquee var(--duration, 30s) linear infinite',
        'marquee-vertical':
          'marquee-vertical var(--duration, 30s) linear infinite',
        'slow-zoom': 'slow-zoom 20s linear infinite alternate',
      },
    },
  },
  plugins: [],
};

export default config;
