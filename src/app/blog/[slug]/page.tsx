import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getApprovedBlogBySlug, getApprovedBlogs } from '@/lib/blog/googleSheetsBlogFetcher';
import PublicBlogPost from '@/components/blog/PublicBlogPost';

interface Props {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60; // Next.js ISR: Revalidate every 60s

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getApprovedBlogBySlug(slug);

  if (!post) {
    return {
      title: 'Article Not Found | SoIT Blog',
    };
  }

  return {
    title: `${post.title} | SoIT Blog`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.coverImage ? [post.coverImage] : [],
    },
  };
}

export async function generateStaticParams() {
  const approvedBlogs = await getApprovedBlogs();
  return approvedBlogs.map((blog) => ({
    slug: blog.slug,
  }));
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getApprovedBlogBySlug(slug);

  if (!post) {
    notFound();
  }

  return <PublicBlogPost post={post} />;
}
