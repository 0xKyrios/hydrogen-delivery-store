import {describe, it, expect} from 'vitest';
import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {HeroSection} from './HeroSection';

describe('HeroSection', () => {
  it('renders hero with primary CTA', () => {
    render(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>,
    );

    const heroHeading = screen.getByRole('heading', {level: 1});
    expect(heroHeading).toHaveTextContent(/Welcome/i);
    expect(heroHeading).toHaveTextContent(/Quality Products & Service/i);
    expect(screen.getByRole('link', {name: /SHOP NOW/i})).toBeInTheDocument();
  });

  it('displays expertise signal', () => {
    render(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>,
    );

    expect(screen.getByText(/5\.0/i)).toBeInTheDocument();
  });
});
