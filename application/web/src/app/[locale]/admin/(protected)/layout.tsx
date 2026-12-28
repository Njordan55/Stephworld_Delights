import {requireAdmin} from '@/admin/session';
import {prepareLocale} from '@/i18n/server';

// The layout guards entry. Pages and mutations also check authorization
// independently because Next.js can reuse an existing layout on navigation.
export default async function ProtectedLayout({children,params}: {
  children:React.ReactNode; params:Promise<{locale:string}>
}) {
  await requireAdmin(await prepareLocale(params));
  return children;
}
