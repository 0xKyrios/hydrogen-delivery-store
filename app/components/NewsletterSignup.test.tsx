import {act} from 'react';
import {fireEvent, render, screen} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

vi.mock('~/lib/config/site', async () => {
  const actual =
    await vi.importActual<typeof import('~/lib/config/site')>(
      '~/lib/config/site',
    );

  return {
    ...actual,
    SITE: {
      ...actual.SITE,
      integrations: {
        ...actual.SITE.integrations,
        newsletterBackendUrl: 'https://example.com/api/email-subscriptions',
      },
    },
  };
});

import {
  AUTO_OPEN_DELAY_MS,
  NEWSLETTER_POPUP_STATE_KEY,
  NewsletterSignup,
} from './NewsletterSignup';

const mockFetcher = {
  state: 'idle',
  data: undefined as
    | {subscribed: true; alreadySubscribed: boolean}
    | {accepted: true}
    | {error: string; fieldErrors?: {email?: string}}
    | undefined,
  submit: vi.fn(),
};

const storage = vi.hoisted(() => {
  let store: Record<string, string> = {};

  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    reset: () => {
      store = {};
    },
  };
});

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');

  return {
    ...actual,
    useFetcher: () => mockFetcher,
  };
});

vi.mock('~/components/ui/dialog', () => ({
  Dialog: ({
    open,
    children,
    onOpenChange,
  }: {
    open: boolean;
    children: React.ReactNode;
    onOpenChange?: (open: boolean) => void;
  }) =>
    open ? (
      <div data-testid="dialog-root">
        <button type="button" onClick={() => onOpenChange?.(false)}>
          Close
        </button>
        {children}
      </div>
    ) : null,
  DialogContent: ({children}: {children: React.ReactNode}) => (
    <div role="dialog">{children}</div>
  ),
  DialogHeader: ({children}: {children: React.ReactNode}) => (
    <div>{children}</div>
  ),
  DialogTitle: ({children}: {children: React.ReactNode}) => <h2>{children}</h2>,
  DialogDescription: ({children}: {children: React.ReactNode}) => (
    <p>{children}</p>
  ),
}));

describe('NewsletterSignup', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    storage.reset();
    storage.getItem.mockClear();
    storage.setItem.mockClear();
    storage.removeItem.mockClear();
    mockFetcher.state = 'idle';
    mockFetcher.data = undefined;
    mockFetcher.submit.mockReset();

    Object.defineProperty(window, 'localStorage', {
      value: storage,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens after the auto-open delay when not suppressed', () => {
    render(<NewsletterSignup />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(AUTO_OPEN_DELAY_MS);
    });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('does not open when popup was dismissed before', () => {
    storage.setItem(
      NEWSLETTER_POPUP_STATE_KEY,
      JSON.stringify({dismissed: true}),
    );

    render(<NewsletterSignup />);

    act(() => {
      vi.advanceTimersByTime(AUTO_OPEN_DELAY_MS);
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('does not open when popup was already subscribed before', () => {
    storage.setItem(
      NEWSLETTER_POPUP_STATE_KEY,
      JSON.stringify({subscribed: true}),
    );

    render(<NewsletterSignup />);

    act(() => {
      vi.advanceTimersByTime(AUTO_OPEN_DELAY_MS);
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('does not crash when popup state storage contains invalid JSON primitives', () => {
    storage.setItem(NEWSLETTER_POPUP_STATE_KEY, JSON.stringify('broken'));

    render(<NewsletterSignup />);

    act(() => {
      vi.advanceTimersByTime(AUTO_OPEN_DELAY_MS);
    });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('shows inline validation errors for invalid emails', async () => {
    render(<NewsletterSignup />);

    act(() => {
      vi.advanceTimersByTime(AUTO_OPEN_DELAY_MS);
    });

    fireEvent.click(screen.getByRole('button', {name: /subscribe/i}));

    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(mockFetcher.submit).not.toHaveBeenCalled();
  });

  it('submits normalized JSON through fetcher', async () => {
    render(<NewsletterSignup />);

    act(() => {
      vi.advanceTimersByTime(AUTO_OPEN_DELAY_MS);
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: {value: ' Test@Example.com '},
    });
    fireEvent.click(screen.getByRole('button', {name: /subscribe/i}));

    expect(mockFetcher.submit).toHaveBeenCalledWith(
      {email: 'test@example.com'},
      expect.objectContaining({
        method: 'POST',
        action: '/api/email-subscriptions',
        encType: 'application/json',
      }),
    );
  });

  it('shows loading state while submitting', () => {
    mockFetcher.state = 'submitting';
    render(<NewsletterSignup />);

    act(() => {
      vi.advanceTimersByTime(AUTO_OPEN_DELAY_MS);
    });

    expect(screen.getByRole('button', {name: /subscribing/i})).toBeDisabled();
  });

  it('shows success feedback and persists subscription suppression', () => {
    mockFetcher.data = {subscribed: true, alreadySubscribed: false};
    render(<NewsletterSignup />);

    act(() => {
      vi.advanceTimersByTime(AUTO_OPEN_DELAY_MS);
    });

    expect(
      screen.getByText("You're successfully subscribed!"),
    ).toBeInTheDocument();
    expect(storage.setItem).toHaveBeenCalledWith(
      NEWSLETTER_POPUP_STATE_KEY,
      JSON.stringify({subscribed: true}),
    );
  });

  it('shows already subscribed feedback', () => {
    mockFetcher.data = {subscribed: true, alreadySubscribed: true};
    render(<NewsletterSignup />);

    act(() => {
      vi.advanceTimersByTime(AUTO_OPEN_DELAY_MS);
    });

    expect(screen.getByText("You're already on our list!")).toBeInTheDocument();
  });

  it('dismisses the popup without persisting a subscription on accepted responses', () => {
    const {rerender} = render(<NewsletterSignup />);

    act(() => {
      vi.advanceTimersByTime(AUTO_OPEN_DELAY_MS);
    });

    mockFetcher.data = {accepted: true};
    rerender(<NewsletterSignup />);

    expect(storage.setItem).toHaveBeenCalledWith(
      NEWSLETTER_POPUP_STATE_KEY,
      JSON.stringify({dismissed: true}),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows a generic error message', () => {
    mockFetcher.data = {error: 'Something went wrong. Please try again.'};
    render(<NewsletterSignup />);

    act(() => {
      vi.advanceTimersByTime(AUTO_OPEN_DELAY_MS);
    });

    expect(
      screen.getByText('Something went wrong. Please try again.'),
    ).toBeInTheDocument();
  });

  it('persists dismissal when user closes the popup', async () => {
    render(<NewsletterSignup />);

    act(() => {
      vi.advanceTimersByTime(AUTO_OPEN_DELAY_MS);
    });

    fireEvent.click(screen.getByRole('button', {name: /^close$/i}));

    expect(storage.setItem).toHaveBeenCalledWith(
      NEWSLETTER_POPUP_STATE_KEY,
      JSON.stringify({dismissed: true}),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
