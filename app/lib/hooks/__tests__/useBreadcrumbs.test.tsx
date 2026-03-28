import type React from 'react';
import {renderHook} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {useBreadcrumbs} from '~/hooks/useBreadcrumbs';

describe('useBreadcrumbs integration', () => {
  it('builds breadcrumbs for static category articles without a blogs level', () => {
    const wrapper = ({children}: {children: React.ReactNode}) => (
      <MemoryRouter initialEntries={['/general/harvest-festival']}>
        {children}
      </MemoryRouter>
    );

    const {result} = renderHook(() => useBreadcrumbs(), {wrapper});

    expect(result.current?.map((item) => item.label)).toEqual([
      'Home',
      'General',
      'Harvest Festival',
    ]);
    expect(result.current?.[1].href).toBe('/general');
  });

  it('strips -copy suffix from breadcrumb labels', () => {
    const wrapper = ({children}: {children: React.ReactNode}) => (
      <MemoryRouter initialEntries={['/products/beef-rendang-copy']}>
        {children}
      </MemoryRouter>
    );

    const {result} = renderHook(() => useBreadcrumbs(), {wrapper});

    expect(result.current?.map((item) => item.label)).toEqual([
      'Home',
      'Products',
      'Beef Rendang',
    ]);
  });

  it('strips -copy-N suffix from breadcrumb labels', () => {
    const wrapper = ({children}: {children: React.ReactNode}) => (
      <MemoryRouter initialEntries={['/products/chicken-curry-copy-2']}>
        {children}
      </MemoryRouter>
    );

    const {result} = renderHook(() => useBreadcrumbs(), {wrapper});

    expect(result.current?.map((item) => item.label)).toEqual([
      'Home',
      'Products',
      'Chicken Curry',
    ]);
  });
});
