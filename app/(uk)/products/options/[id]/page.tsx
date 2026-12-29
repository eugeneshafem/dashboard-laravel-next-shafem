import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OptionEditor } from '@/components/sections/options/OptionEditor';
import { getOption } from '@/lib/api/catalog';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getOption((await params).id))?.name.uk ?? 'Опція' };
}

export default async function OptionPage({ params }: Props) {
  const { id } = await params;
  const form = await getOption(id);
  if (!form) notFound();
  return <OptionEditor key={id} id={id} initialForm={form} />;
}
