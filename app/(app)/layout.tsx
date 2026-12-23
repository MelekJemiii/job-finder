import Nav from '@/components/Nav';
import { currentProfile } from '@/lib/data';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const person = await currentProfile();
  return (
    <>
      <Nav admin={person.role === 'admin'} />
      <main className="wrap page">{children}</main>
    </>
  );
}
