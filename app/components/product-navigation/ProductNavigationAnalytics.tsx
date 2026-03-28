import {useCallback} from 'react';
import {useAnalytics} from '@shopify/hydrogen';

export function useProductNavigationAnalytics() {
  const {publish} = useAnalytics();

  const trackNavigationClick = useCallback(
    (
      navigationItemId: string,
      navigationItemLabel: string,
      navigationType: 'desktop_sidebar' | 'mobile_chips',
    ) => {
      publish(
        'custom_product_navigation_click',
        {
          navigation_item_id: navigationItemId,
          navigation_item_label: navigationItemLabel,
          navigation_type: navigationType,
          user_agent:
            typeof window !== 'undefined' ? window.navigator.userAgent : 'server',
          timestamp: new Date().toISOString(),
        },
      );
    },
    [publish],
  );

  return {
    trackNavigationClick,
  };
}
