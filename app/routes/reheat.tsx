import {redirect} from 'react-router';

export async function loader() {
  return redirect('/faq/reheating-information', {status: 301});
}
