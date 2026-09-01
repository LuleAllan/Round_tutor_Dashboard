import { redirect } from 'next/navigation';

/** The console has no landing page; the gate on /dashboard decides. */
export default function HomePage() {
  redirect('/dashboard');
}
