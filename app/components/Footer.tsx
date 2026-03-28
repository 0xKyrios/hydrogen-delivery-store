import {Suspense} from 'react';
import {Await, Link} from 'react-router';
import type {FooterQuery, HeaderQuery} from 'storefrontapi.generated';
import {Mail, MapPin} from '~/components/icons/lucide';
import {Separator} from '~/components/ui/separator';
import {SocialIcon} from 'react-social-icons';
import {WhatsAppIcon} from '~/components/ui/WhatsAppIcon';
import {NewsletterSignup} from '~/components/NewsletterSignup';
import {SHOP_INFO} from '~/lib/constants/shop';
import {SITE} from '~/lib/config/site';

const linkClassName = 'underline hover:text-accent transition-colors';
const socialIconClassName =
  'h-14 w-14 hover:scale-110 active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';
const socialIconStyle = {width: 56, height: 56} as const;

interface FooterProps {
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
}

export function Footer({
  footer: footerPromise,
  header: _header,
  publicStoreDomain: _publicStoreDomain,
}: FooterProps) {
  const hasSocialLinks =
    SITE.social.facebook || SITE.social.instagram || SITE.social.tiktok;

  return (
    <>
      <NewsletterSignup />
      <Suspense>
        <Await resolve={footerPromise}>
          {(_footer) => (
            <footer className="bg-surface-100 text-foreground border-t border-border">
              <div className="max-w-6xl mx-auto py-8 md:py-16 px-4">
                {/* Three Column Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Left Column: Contact Info */}
                  <div className="space-y-4 text-center md:text-left order-2 md:order-1">
                    <h3 className="text-sm font-semibold uppercase tracking-wide">
                      Contact
                    </h3>
                    <div className="space-y-2">
                      {SHOP_INFO.whatsappUrl && SHOP_INFO.whatsapp && (
                        <p className="text-sm">
                          <a
                            href={SHOP_INFO.whatsappUrl}
                            className="flex items-center justify-center md:justify-start gap-2 underline hover:text-accent transition-colors"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <WhatsAppIcon className="w-5 h-5" />
                            {SHOP_INFO.whatsapp}
                          </a>
                        </p>
                      )}
                      {SHOP_INFO.email && (
                        <p className="text-sm">
                          <a
                            href={`mailto:${SHOP_INFO.email}`}
                            className="flex items-center justify-center md:justify-start gap-2 underline hover:text-accent transition-colors"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Mail className="w-5 h-5" />
                            {SHOP_INFO.email}
                          </a>
                        </p>
                      )}
                      {SHOP_INFO.address && (
                        <div className="space-y-1">
                          <p className="text-sm flex items-center justify-center md:justify-start gap-2">
                            <MapPin className="w-5 h-5" />
                            <span>{SHOP_INFO.address}</span>
                          </p>
                          {SHOP_INFO.appointmentNote && (
                            <p className="text-sm">
                              [{SHOP_INFO.appointmentNote}]
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Center Column: Brand + Social */}
                  <div className="space-y-6 text-center order-1 md:order-2">
                    <img
                      src={SITE.logos.transparent}
                      alt={SITE.name}
                      width={250}
                      height={100}
                      loading="lazy"
                      decoding="async"
                      className="h-14 w-auto mx-auto object-contain"
                    />
                    {hasSocialLinks && (
                      <div className="flex justify-center space-x-6">
                        {SITE.social.facebook && (
                          <SocialIcon
                            url={SITE.social.facebook}
                            aria-label="Visit us on Facebook"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={socialIconClassName}
                            style={socialIconStyle}
                          />
                        )}
                        {SITE.social.instagram && (
                          <SocialIcon
                            url={SITE.social.instagram}
                            aria-label="Visit us on Instagram"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={socialIconClassName}
                            style={socialIconStyle}
                          />
                        )}
                        {SITE.social.tiktok && (
                          <SocialIcon
                            url={SITE.social.tiktok}
                            aria-label="Visit us on TikTok"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={socialIconClassName}
                            style={socialIconStyle}
                          />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Info + Policies */}
                  <div className="space-y-4 text-center md:text-right order-3">
                    <h3 className="text-sm font-semibold uppercase tracking-wide">
                      Info
                    </h3>
                    <div className="flex flex-col md:items-end space-y-1 text-sm">
                      <Link to="/faq/general" className={linkClassName}>
                        FAQ
                      </Link>
                      <Link
                        to="/policies/shipping-policy"
                        className={linkClassName}
                      >
                        Shipping Policy
                      </Link>
                      <Link
                        to="/policies/privacy-policy"
                        className={linkClassName}
                      >
                        Privacy Policy
                      </Link>
                      <Link
                        to="/policies/terms-of-service"
                        className={linkClassName}
                      >
                        Terms of Service
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Copyright */}
                <div className="mt-8">
                  <Separator className="my-6" />
                  <p className="text-center text-sm text-foreground">
                    &copy; {new Date().getFullYear()} {SITE.name}. All rights
                    reserved.
                  </p>
                </div>
              </div>
            </footer>
          )}
        </Await>
      </Suspense>
    </>
  );
}
