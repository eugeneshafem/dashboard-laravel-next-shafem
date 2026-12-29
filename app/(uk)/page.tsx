import { redirect } from 'next/navigation';

/** The panel opens on orders. */
export default function HomePage() {
  redirect('/orders');
}
