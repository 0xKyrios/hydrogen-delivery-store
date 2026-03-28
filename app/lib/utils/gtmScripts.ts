/**
 * Google Tag Manager script helpers for server-side rendering.
 *
 * The inline GTM bootstrap script is deferred via requestIdleCallback
 * to avoid blocking the main thread on initial page load.
 */

/** GTM container ID format validation pattern */
export const GTM_ID_PATTERN = /^GTM-[A-Z0-9]+$/;

/**
 * Build the inline GTM bootstrap script.
 *
 * Uses requestIdleCallback (with a 2 s timeout) so the GTM library
 * is fetched only when the browser is idle, falling back to a
 * 1 s setTimeout in browsers that don't support rIC.
 */
export function buildGtmInlineScript(gtmContainerId: string): string {
  return (
    `window.addEventListener('load',function(){` +
    `var loadGtm=function(){` +
    `(function(w,d,s,l,i){` +
    `w[l]=w[l]||[];` +
    `w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});` +
    `var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';` +
    `j.async=true;` +
    `j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;` +
    `f.parentNode.insertBefore(j,f);` +
    `})(window,document,'script','dataLayer',${JSON.stringify(gtmContainerId)});` +
    `};` +
    `if('requestIdleCallback'in window){` +
    `requestIdleCallback(loadGtm,{timeout:2000});` +
    `}else{` +
    `setTimeout(loadGtm,1000);` +
    `}` +
    `});`
  );
}
