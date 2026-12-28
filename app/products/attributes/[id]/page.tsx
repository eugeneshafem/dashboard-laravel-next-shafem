import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AttributeEditor } from '@/components/sections/attributes/AttributeEditor';
import { getAttribute } from '@/lib/api/catalog';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getAttribute((await params).id))?.name.uk ?? 'Характеристика' };
}

export default async function AttributePage({ params }: Props) {
  const { id } = await params;
  const form = await getAttribute(id);
  if (!form) notFound();
  return <AttributeEditor key={id} id={id} initialForm={form} />;
}
