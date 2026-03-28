import {redirect} from 'react-router';

export async function loader() {
  // Redirect collections index to products page for MVP
  return redirect('/products', {
    status: 301,
  });
}

export default function CollectionsIndexRedirect() {
  return null;
}
