import type {ComponentProps, ReactElement} from 'react';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {render} from '@testing-library/react';
import type {Toaster as SonnerComponent} from 'sonner';
import {Toaster} from './sonner';

const sonnerToasterSpy = vi.hoisted(() => vi.fn(() => null));

vi.mock('sonner', () => ({
  Toaster: sonnerToasterSpy,
}));

type SonnerProps = ComponentProps<typeof SonnerComponent>;

const getLastCallProps = (): SonnerProps => {
  const calls = sonnerToasterSpy.mock.calls as unknown[][];
  const call = calls[calls.length - 1];
  if (!call?.[0]) {
    throw new Error('Sonner Toaster was not called');
  }
  return call[0] as SonnerProps;
};

describe('Toaster', () => {
  beforeEach(() => {
    sonnerToasterSpy.mockClear();
  });

  it('applies the expected defaults', () => {
    render(<Toaster />);
    const props = getLastCallProps();

    expect(props.theme).toBe('light');
    expect(props.position).toBe('top-center');
    expect(props.richColors).toBe(true);
    expect(props.closeButton).toBe(true);
    expect(props.gap).toBe(8);
    expect(props.className).toContain('toaster');
    expect(props.className).toContain('group');
  });

  it('forwards offsets and overrides', () => {
    render(
      <Toaster
        offset={{top: 88}}
        mobileOffset={{top: 120}}
        richColors={false}
      />,
    );
    const props = getLastCallProps();

    expect(props.offset).toEqual({top: 88});
    expect(props.mobileOffset).toEqual({top: 120});
    expect(props.richColors).toBe(false);
  });

  it('applies brand class names, styles, and icons', () => {
    render(<Toaster />);
    const props = getLastCallProps();
    const options = props.toastOptions;
    const successIcon = props.icons?.success as
      | ReactElement<{className?: string}>
      | undefined;

    expect(options?.className).toContain('store-toast');
    expect(options?.classNames?.success).toContain('store-toast-success');
    expect(options?.classNames?.error).toContain('store-toast-error');
    expect(options?.style).toMatchObject({color: 'var(--color-foreground)'});
    expect(successIcon?.props.className).toContain(
      'text-[var(--color-success)]',
    );
  });

  it('merges custom toast options', () => {
    render(
      <Toaster
        toastOptions={{
          classNames: {toast: 'custom-toast'},
          style: {boxShadow: 'none'},
          className: 'extra-toast',
        }}
      />,
    );
    const props = getLastCallProps();
    const options = props.toastOptions;

    expect(options?.className).toContain('store-toast');
    expect(options?.className).toContain('extra-toast');
    expect(options?.classNames?.toast).toContain('custom-toast');
    expect(options?.style?.boxShadow).toBe('none');
  });
});
