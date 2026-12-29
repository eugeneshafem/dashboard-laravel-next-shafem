import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TagEditor } from '@/components/sections/blog/TagEditor';
import { getTagForm } from '@/lib/api/blog';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getTagForm((await params).id))?.name.uk ?? 'Тег' };
}

export default async function TagPage({ params }: Props) {
  const { id } = await params;
  const form = await getTagForm(id);
  if (!form) notFound();
  return <TagEditor key={id} id={id} initialForm={form} />;
}
