import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PostEditor } from '@/components/sections/blog/PostEditor';
import { getAuthors, getPostForm, getTags } from '@/lib/api/blog';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getPostForm((await params).id))?.name.uk ?? 'Стаття' };
}

export default async function PostPage({ params }: Props) {
  const { id } = await params;
  const [form, tags, authors] = await Promise.all([getPostForm(id), getTags(), getAuthors()]);
  if (!form) notFound();
  return <PostEditor key={id} id={id} initialForm={form} tags={tags} authors={authors} />;
}
