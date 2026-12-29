import type { Metadata } from 'next';
import { PostEditor } from '@/components/sections/blog/PostEditor';
import { getAuthors, getPostCopy, getTags } from '@/lib/api/blog';
import { emptyPost } from '@/lib/blogForm';
import { today } from '@/lib/dates';

export const metadata: Metadata = { title: 'Нова стаття' };

type Props = { searchParams: Promise<{ copy?: string | string[] }> };

/** An empty form, or a copy: /blog/new?copy=… */
export default async function NewPostPage({ searchParams }: Props) {
  const { copy } = await searchParams;
  const [copied, tags, authors] = await Promise.all([
    typeof copy === 'string' ? getPostCopy(copy) : undefined,
    getTags(),
    getAuthors(),
  ]);
  return (
    <PostEditor
      key={copied?.id ?? 'new'}
      // BACKEND: the author is the signed-in user.
      initialForm={copied ?? emptyPost(authors[0].name, today())}
      tags={tags}
      authors={authors}
      isCopy={Boolean(copied)}
    />
  );
}
