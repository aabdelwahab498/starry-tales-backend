import { prisma } from '../config/database';
import { ApiError } from '../middleware/error-handler';
import { CreateBlogPostInput, UpdateBlogPostInput } from '../validations/blog.validation';
import { generateUniqueSlug as generateSlug } from '../utils/slugify';

export async function createBlogPost(data: CreateBlogPostInput) {
  const slug = generateSlug((data.title as Record<string, string>).en);
  return prisma.blogPost.create({
    data: {
      ...data,
      slug,
    },
  });
}

export async function getBlogPosts(options: { publishedOnly?: boolean; language?: string } = {}) {
  const where = options.publishedOnly ? { isPublished: true } : {};

  const posts = await prisma.blogPost.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  if (options.language) {
    return posts.map((post: typeof posts[0]) => ({
      ...post,
      title: (post.title as Record<string, string>)[options.language!] || (post.title as Record<string, string>).en,
      content: (post.content as Record<string, string>)[options.language!] || (post.content as Record<string, string>).en,
      excerpt: post.excerpt
        ? (post.excerpt as Record<string, string>)[options.language!] || (post.excerpt as Record<string, string>).en
        : null,
    }));
  }

  return posts;
}

export async function getBlogPostById(id: string) {
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) {
    const error = new Error('Blog post not found') as ApiError;
    error.statusCode = 404;
    throw error;
  }
  return post;
}

export async function getBlogPostBySlug(slug: string) {
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) {
    const error = new Error('Blog post not found') as ApiError;
    error.statusCode = 404;
    throw error;
  }
  return post;
}

export async function updateBlogPost(id: string, data: UpdateBlogPostInput) {
  await getBlogPostById(id);
  return prisma.blogPost.update({
    where: { id },
    data,
  });
}

export async function deleteBlogPost(id: string) {
  await getBlogPostById(id);
  await prisma.blogPost.delete({ where: { id } });
  return { message: 'Blog post deleted successfully' };
}

