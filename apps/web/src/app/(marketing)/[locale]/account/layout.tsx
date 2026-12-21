import { hasLocale } from 'next-intl';
import { notFound, redirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/blocks/section';
import { getSessionAction } from '@/app/actions/auth';
import { AccountSidebar } from './account-sidebar';
import { locales } from '@/i18n/routing';

export default async function AccountLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const route = await params;
  if (!hasLocale(locales, route.locale)) notFound();
  setRequestLocale(route.locale);

  const session = await getSessionAction();
  if (!session) {
    redirect(`/${route.locale}/login?redirectTo=/${route.locale}/account`);
  }

  return (
    <Section>
      <div className="grid gap-10 lg:grid-cols-[260px,1fr]">
        <AccountSidebar locale={route.locale} user={{ name: session.name, email: session.email }} />
        <div>{children}</div>
      </div>
    </Section>
  );
}
