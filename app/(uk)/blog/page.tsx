import { Suspense } from 'react';
import { PostsTable } from '@/components/sections/blog/PostsTable';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getAuthors, getPosts, getTags } from '@/lib/api/blog';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/blog');

export default async function BlogPage() {
  const [posts, tags, authors] = await Promise.all([getPosts(), getTags(), getAuthors()]);
  return (
    <Suspense fallback={<TableSkeleton rows={10} />}>
      <PostsTable initialPosts={posts} tags={tags} authors={authors} />
    </Suspense>
  );
}
