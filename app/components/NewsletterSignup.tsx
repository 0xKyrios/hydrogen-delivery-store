'use client';

import {useEffect, useState} from 'react';
import {useFetcher} from 'react-router';
import {Mail} from '~/components/icons/lucide';
import {Button} from '~/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog';
import {Input} from '~/components/ui/input';
import {Label} from '~/components/ui/label';
import {parseEmailSubscription} from '~/lib/schemas/emailSubscription';

import {SITE} from '~/lib/config/site';

const AUTO_OPEN_DELAY_MS = 5000;
const NEWSLETTER_POPUP_STATE_KEY = `${SITE.branding.keyPrefix}-newsletter-popup-state`;

interface NewsletterPopupState {
  dismissed?: boolean;
  subscribed?: boolean;
}

type SubscriptionResponse =
  | {subscribed: true; alreadySubscribed: boolean}
  | {accepted: true}
  | {error: string; fieldErrors?: {email?: string}};

export function NewsletterSignup() {
  const fetcher = useFetcher<SubscriptionResponse>();
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [isOpen, setIsOpen] = useState(false);

  const isEnabled = Boolean(SITE.integrations.newsletterBackendUrl);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const popupState = getPopupState();
    if (popupState.dismissed || popupState.subscribed) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, AUTO_OPEN_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [isEnabled]);

  useEffect(() => {
    if (fetcher.state !== 'idle') {
      return;
    }

    if (isSuccessResponse(fetcher.data)) {
      savePopupState({subscribed: true});
      setFieldError(undefined);
      setEmail('');

      const timer = window.setTimeout(() => {
        setIsOpen(false);
      }, 1600);

      return () => window.clearTimeout(timer);
    }

    if (isAcceptedResponse(fetcher.data)) {
      savePopupState({dismissed: true});
      setFieldError(undefined);
      setEmail('');
      setIsOpen(false);
      return;
    }

    if (isErrorResponse(fetcher.data)) {
      setFieldError(fetcher.data.fieldErrors?.email);
    }
  }, [fetcher.data, fetcher.state]);

  const isLoading = fetcher.state !== 'idle';
  const response = fetcher.data;
  const isSuccess = isSuccessResponse(response);
  const generalError =
    isErrorResponse(response) && !response.fieldErrors?.email
      ? response.error
      : undefined;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = parseEmailSubscription({email});
    if (!result.success) {
      setFieldError(result.fieldErrors.email);
      return;
    }

    setFieldError(undefined);

    void fetcher.submit(result.data, {
      method: 'POST',
      action: '/api/email-subscriptions',
      encType: 'application/json',
    });
  };

  const handleDismiss = () => {
    savePopupState({dismissed: true});
    setIsOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);

    if (!open && !isSuccessResponse(fetcher.data)) {
      savePopupState({dismissed: true});
    }
  };

  if (!isEnabled) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-md data-[state=closed]:slide-out-to-bottom-2 data-[state=open]:slide-in-from-bottom-2 data-[state=open]:zoom-in-98"
        closeButtonClassName="right-3 top-3 flex size-11 items-center justify-center rounded-full transition-all hover:bg-accent/50"
        onPointerDownOutside={handleDismiss}
        onEscapeKeyDown={handleDismiss}
      >
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Mail className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-center">
            Join our mailing list
          </DialogTitle>
          <DialogDescription className="text-center">
            Get product updates, launch news, and special offers.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="newsletter-email">Email</Label>
            <Input
              id="newsletter-email"
              type="email"
              value={email}
              placeholder="john@email.com"
              disabled={isLoading || isSuccess}
              aria-invalid={fieldError ? 'true' : 'false'}
              aria-describedby={
                fieldError ? 'newsletter-email-error' : undefined
              }
              className={fieldError ? 'border-destructive' : undefined}
              onChange={(event) => {
                setEmail(event.target.value);
                if (fieldError) {
                  setFieldError(undefined);
                }
              }}
            />
            {fieldError ? (
              <p
                id="newsletter-email-error"
                className="text-sm text-destructive"
              >
                {fieldError}
              </p>
            ) : null}
          </div>

          {isSuccess ? (
            <div
              className="rounded-md bg-emerald-50 p-3 text-center text-sm text-emerald-800"
              role="status"
              aria-live="polite"
            >
              {response.alreadySubscribed
                ? "You're already on our list!"
                : "You're successfully subscribed!"}
            </div>
          ) : null}

          {generalError ? (
            <div
              className="rounded-md bg-destructive/10 p-3 text-sm text-destructive"
              role="alert"
              aria-live="assertive"
            >
              {generalError}
            </div>
          ) : null}

          <Button
            type="submit"
            className="mt-1 w-full transition-transform hover:scale-[1.02]"
            isLoading={isLoading}
            loadingText="Subscribing..."
            disabled={isSuccess}
          >
            Subscribe
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function isSuccessResponse(
  data: SubscriptionResponse | undefined,
): data is {subscribed: true; alreadySubscribed: boolean} {
  return data !== undefined && 'subscribed' in data && data.subscribed === true;
}

function isErrorResponse(
  data: SubscriptionResponse | undefined,
): data is {error: string; fieldErrors?: {email?: string}} {
  return data !== undefined && 'error' in data;
}

function isAcceptedResponse(
  data: SubscriptionResponse | undefined,
): data is {accepted: true} {
  return data !== undefined && 'accepted' in data && data.accepted === true;
}

function getPopupState(): NewsletterPopupState {
  try {
    const value = window.localStorage.getItem(NEWSLETTER_POPUP_STATE_KEY);

    if (!value) {
      return {};
    }

    const parsedValue: unknown = JSON.parse(value);

    if (!parsedValue || typeof parsedValue !== 'object') {
      return {};
    }

    return parsedValue as NewsletterPopupState;
  } catch {
    return {};
  }
}

function savePopupState(nextState: NewsletterPopupState) {
  const currentState = getPopupState();

  try {
    window.localStorage.setItem(
      NEWSLETTER_POPUP_STATE_KEY,
      JSON.stringify({...currentState, ...nextState}),
    );
  } catch {
    // Silently ignore localStorage errors (e.g., quota exceeded, private browsing)
  }
}

export {AUTO_OPEN_DELAY_MS, NEWSLETTER_POPUP_STATE_KEY};
