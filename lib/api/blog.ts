// STUB: reads the files from data/. BACKEND: replace the bodies with requests to the Laravel API.
import { AUTHORS, POSTS, POST_DETAILS, TAGS, TAG_DETAILS } from '@/data/blog';
import { emptyPost, emptyTag } from '@/lib/blogForm';
import { copyRecord } from '@/lib/catalogRecord';
import { seo, toSlug } from '@/lib/productForm';
import type { Post, PostForm, PostTag, TagForm } from '@/types/blog';
import type { Author, RecordHistory } from '@/types/history';

/** Articles, the newest first. */
export async function getPosts(): Promise<Post[]> {
  return POSTS;
}

export async function getAuthors(): Promise<Author[]> {
  return AUTHORS;
}

export async function getTags(): Promise<PostTag[]> {
  return TAGS;
}

/** Number of articles with every tag. */
export async function getTagCounts(): Promise<Record<string, number>> {
  return Object.fromEntries(TAGS.map(({ id }) => [id, POSTS.filter(({ tags }) => tags.includes(id)).length]));
}

/** STUB: a scheduled article was written before its publication. */
function historyOf({ author, publishedAt }: Post): RecordHistory {
  const by = AUTHORS.find(({ name }) => name === author) ?? AUTHORS[0];
  const at = `${publishedAt > '2026-12-24' ? '2026-12-24' : publishedAt}T10:00`;
  return { addedBy: by, addedAt: at, changedBy: by, changedAt: at };
}

export async function getPostForm(id: string): Promise<PostForm | undefined> {
  const post = POSTS.find((item) => item.id === id);
  if (!post) return undefined;
  const empty = emptyPost(post.author, post.publishedAt);
  return {
    ...empty,
    ...post,
    name: { ...empty.name, ...post.name, en: post.name.en ?? '' },
    slug: toSlug(post.name.uk),
    history: historyOf(post),
    ...POST_DETAILS[id],
  };
}

/** A new article with the texts of another one. */
export async function getPostCopy(id: string): Promise<PostForm | undefined> {
  const form = await getPostForm(id);
  if (!form) return undefined;
  const { copy, number } = copyRecord(form, POSTS);
  return { ...copy, slug: `${form.slug}-${number}`, history: undefined };
}

export async function getTagForm(id: string): Promise<TagForm | undefined> {
  const tag = TAGS.find((item) => item.id === id);
  if (!tag) return undefined;
  const empty = emptyTag();
  return {
    ...empty,
    ...tag,
    name: { uk: tag.name.uk, ru: tag.name.ru ?? '', en: tag.name.en ?? '' },
    slug: toSlug(tag.name.uk),
    seoTitle: { ...empty.seoTitle, uk: seo(['h1', 'site'], 'статті та поради') },
    ...TAG_DETAILS[id],
  };
}
