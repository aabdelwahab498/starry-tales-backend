import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../types';
import * as blogService from '../services/blog.service';
import { CreateBlogPostInput, UpdateBlogPostInput } from '../validations/blog.validation';

export async function createBlogPost(req: AuthenticatedRequest, res: Response) {
  const data = req.body as CreateBlogPostInput;
  const post = await blogService.createBlogPost(data);
  res.status(201).json({ success: true, data: post });
}

export async function getBlogPosts(req: Request, res: Response) {
  const publishedOnly = req.query.published === 'true';
  const language = req.query.lang as string | undefined;
  const posts = await blogService.getBlogPosts({ publishedOnly, language });
  res.status(200).json({ success: true, data: posts });
}

export async function getBlogPostById(req: Request, res: Response) {
  const { id } = req.params;
  const post = await blogService.getBlogPostById(id);
  res.status(200).json({ success: true, data: post });
}

export async function getBlogPostBySlug(req: Request, res: Response) {
  const { slug } = req.params;
  const post = await blogService.getBlogPostBySlug(slug);
  res.status(200).json({ success: true, data: post });
}

export async function updateBlogPost(req: Request, res: Response) {
  const { id } = req.params;
  const data = req.body as UpdateBlogPostInput;
  const post = await blogService.updateBlogPost(id, data);
  res.status(200).json({ success: true, data: post });
}

export async function deleteBlogPost(req: Request, res: Response) {
  const { id } = req.params;
  const result = await blogService.deleteBlogPost(id);
  res.status(200).json({ success: true, data: result });
}

