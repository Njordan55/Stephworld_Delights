import AppShell from '@/components/layout/AppShell';
import Footer from '@/components/layout/Footer';

export default function StorefrontLayout({children}: {children: React.ReactNode}) {
  return <AppShell>{children}<Footer /></AppShell>;
}
