import React from 'react';
import type { Metadata } from 'next';
import { getApprovedBlogs } from '@/lib/blog/googleSheetsBlogFetcher';
import PublicBlogList from '@/components/blog/PublicBlogList';

export const metadata: Metadata = {
  title: 'Blog | School of Information Technology, RGPV',
  description:
    'Read articles, technical tutorials, research breakthroughs, and student achievements from the School of Information Technology (SoIT), RGPV.',
};

// Next.js ISR: Revalidate cached pages every 60 seconds
export const revalidate = 60;

export default async function BlogHomePage() {
  const approvedBlogs = await getApprovedBlogs();
  const googleFormUrl =
    process.env.NEXT_PUBLIC_GOOGLE_FORM_URL ||
    process.env.GOOGLE_FORM_URL ||
    'https://forms.google.com';

  return (
    <PublicBlogList
      initialBlogs={approvedBlogs}
      googleFormUrl={googleFormUrl}
    />
  );
}
