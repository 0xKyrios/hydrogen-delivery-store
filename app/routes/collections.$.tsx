import {redirect} from 'react-router';

export async function loader() {
  // Redirect any collection requests to products page for MVP
  return redirect('/products', {
    status: 301,
  });
}

export default function CollectionRedirect() {
  return null;
}
