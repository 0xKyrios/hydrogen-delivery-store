/**
 * Meta Pixel script builders for server-side rendering.
 *
 * These generate inline script strings embedded in the Layout <head> via
 * dangerouslySetInnerHTML. Split into two phases:
 *   1. Stub – queues events immediately before the external script loads.
 *   2. Bootstrap – loads the real SDK and flushes queued events.
 */

const STUB_SCRIPT =
  `!function(){` +
  `if(window.fbq)return;` +
  `var fbq=function(){fbq.queue=fbq.queue||[];fbq.queue.push(arguments)};` +
  `fbq.loaded=false;` +
  `fbq.queue=[];` +
  `window.fbq=fbq;` +
  `window._fbq=fbq;` +
  `fbq('track','PageView');` +
  `}();`;

const BOOTSTRAP_TEMPLATE =
  `!function(){` +
  `var existingQueue=window.fbq&&window.fbq.queue?window.fbq.queue.slice():[];` +
  `!function(f,b,e,v,n,t,s){` +
  `if(f.fbq&&f.fbq.loaded)return;` +
  `n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};` +
  `if(!f._fbq)f._fbq=n;` +
  `n.push=n;` +
  `n.loaded=!0;` +
  `n.version='2.0';` +
  `n.queue=[];` +
  `t=b.createElement(e);` +
  `t.async=!0;` +
  `t.src=v;` +
  `s=b.getElementsByTagName(e)[0];` +
  `s.parentNode.insertBefore(t,s)` +
  `}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');` +
  `window.fbq('init',{{PIXEL_ID}});` +
  `for(var i=0;i<existingQueue.length;i+=1){window.fbq.apply(null,existingQueue[i]);}` +
  `}();`;

export function buildMetaPixelStubScript(): string {
  return STUB_SCRIPT;
}

export function buildMetaPixelBootstrapScript(metaPixelId: string): string {
  return BOOTSTRAP_TEMPLATE.replace(
    '{{PIXEL_ID}}',
    JSON.stringify(metaPixelId),
  );
}
