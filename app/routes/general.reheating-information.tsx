import {redirect} from 'react-router';
import {buildLegacyBlogsRedirectLocation} from '~/lib/blog/redirects';
import type {Route} from './+types/general.reheating-information';

export async function loader({request}: Route.LoaderArgs) {
  const location = buildLegacyBlogsRedirectLocation({
    request,
    targetSegments: ['faq', 'reheating-information'],
    legacySegment: 'general',
  });

  throw redirect(location, {status: 301});
}

export default function GeneralReheatingInformationRedirect() {
  return null;
}
