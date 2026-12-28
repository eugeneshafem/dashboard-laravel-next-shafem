import { Suspense } from 'react';
import { TagsBoard } from '@/components/sections/blog/TagsBoard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getTagCounts, getTags } from '@/lib/api/blog';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/blog/tags');

export default async function TagsPage() {
  const [tags, counts] = await Promise.all([getTags(), getTagCounts()]);
  return (
    <Suspense fallback={<TableSkeleton rows={10} />}>
      <TagsBoard initialTags={tags} counts={counts} />
    </Suspense>
  );
}
