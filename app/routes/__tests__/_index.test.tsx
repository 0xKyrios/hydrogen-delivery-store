import {describe, it, expect, beforeEach, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {HeroSection} from '~/components/home/HeroSection';

// Mock IntersectionObserver
class MockIntersectionObserver {
  observe = vi.fn();
  disconnect = vi.fn();
  unobserve = vi.fn();
}

beforeEach(() => {
  global.IntersectionObserver = MockIntersectionObserver as any;
});

describe('Homepage Sections', () => {
  it('renders hero section', () => {
    render(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>,
    );
    const heroHeading = screen.getByRole('heading', {level: 1});
    expect(heroHeading).toHaveTextContent(/Welcome/i);
    expect(heroHeading).toHaveTextContent(/Quality Products & Service/i);
  });

  it('renders Hero section with CTA button', () => {
    render(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', {name: /SHOP NOW/i})).toBeInTheDocument();
  });
});
