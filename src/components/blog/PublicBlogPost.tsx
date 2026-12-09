import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Calendar,
  User,
  BookOpen,
} from 'lucide-react';
import type { ContentBlock } from '@/types/automated-blog';
import type { ApprovedBlog } from '@/lib/blog/googleSheetsBlogFetcher';

interface PublicBlogPostProps {
  post: ApprovedBlog;
}

export default function PublicBlogPost({ post }: PublicBlogPostProps) {
  const publishedDate = new Date(post.publishedAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  // Extract blocks safely
  const blocks: ContentBlock[] =
    Array.isArray(post.contentBlocks) && post.contentBlocks.length > 0
      ? post.contentBlocks
      : typeof post.content === 'string'
        ? post.content
          .split(/\r?\n\r?\n/)
          .map((p) => p.trim())
          .filter(Boolean)
          .map((text) => ({ type: 'paragraph' as const, text }))
        : [];

  return (
    <div className="min-h-screen bg-slate-50/60 pb-24">
      {/* Header Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#070054] via-[#0a0080] to-[#1400a8] text-white pt-10 pb-20">
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/70 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span>Back to All Articles</span>
          </Link>

          <div>
            <span className="inline-block rounded-full bg-white/10 border border-white/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#ffb300] backdrop-blur-md mb-4">
              {post.category}
            </span>

            <h1 className="font-poppins text-3xl sm:text-5xl font-extrabold text-white leading-tight tracking-tight">
              {post.title}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-white/80 border-t border-white/10 pt-4">
              <span className="inline-flex items-center gap-1.5">
                <User className="size-3.5 text-[#ffb300]" />
                <span>
                  By <strong className="text-white">{post.author}</strong>
                </span>
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5" />
                <span>{publishedDate}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Article Body */}
      <main className="container mx-auto -mt-10 max-w-4xl px-4 sm:px-6 lg:px-8 relative z-10">
        <article className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-12 shadow-xl shadow-slate-200/50">
          {/* Cover Image */}
          {post.coverImage && (
            <div className="relative h-72 sm:h-96 w-full rounded-2xl overflow-hidden bg-slate-100 mb-8 shadow-sm">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className="object-cover"
                unoptimized={post.coverImage.startsWith('http')}
                priority
              />
            </div>
          )}

          {/* Excerpt callout */}
          {post.excerpt && (
            <div className="rounded-2xl border-l-4 border-l-[#e30613] bg-slate-50 p-5 text-sm sm:text-base font-medium italic text-slate-700 leading-relaxed mb-8">
              {post.excerpt}
            </div>
          )}

          {/* Structured Safe Content Rendering (No raw HTML execution, safe from XSS) */}
          <div className="space-y-6 text-sm sm:text-base leading-relaxed text-slate-800 font-sans">
            {blocks.length > 0 ? (
              blocks.map((block: ContentBlock, index: number) => {
                switch (block.type) {
                  case 'heading': {
                    if (block.level === 3) {
                      return (
                        <h3
                          key={index}
                          className="font-poppins text-lg sm:text-xl font-bold text-gray-900 mt-8 mb-3"
                        >
                          {block.text}
                        </h3>
                      );
                    }
                    if (block.level === 4) {
                      return (
                        <h4
                          key={index}
                          className="font-poppins text-base sm:text-lg font-bold text-gray-900 mt-6 mb-2"
                        >
                          {block.text}
                        </h4>
                      );
                    }
                    return (
                      <h2
                        key={index}
                        className="font-poppins text-xl sm:text-2xl font-extrabold text-gray-900 mt-10 mb-4 border-b border-gray-100 pb-2"
                      >
                        {block.text}
                      </h2>
                    );
                  }

                  case 'quote':
                    return (
                      <blockquote
                        key={index}
                        className="rounded-2xl border-l-4 border-[#070054] bg-indigo-50/50 p-4 sm:p-5 italic text-slate-700 my-6"
                      >
                        "{block.text}"
                      </blockquote>
                    );

                  case 'list':
                    return (
                      <ul key={index} className="list-disc list-inside space-y-2 my-4 pl-2 text-slate-700">
                        {block.items?.map((item, itemIdx) => (
                          <li key={itemIdx} className="leading-relaxed">
                            {item}
                          </li>
                        ))}
                      </ul>
                    );

                  case 'paragraph':
                  default:
                    return (
                      <p key={index} className="text-slate-800 leading-relaxed whitespace-pre-line">
                        {block.text}
                      </p>
                    );
                }
              })
            ) : (
              <p className="text-slate-500 italic">No content available for this article.</p>
            )}
          </div>

          {/* Author footer banner */}
          <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-white font-bold text-sm">
                {post.author ? post.author.charAt(0).toUpperCase() : 'S'}
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider font-semibold text-gray-400 block">
                  Author
                </span>
                <span className="font-poppins text-sm font-bold text-gray-900">
                  {post.author}
                </span>
                <span className="block text-xs text-gray-500">
                  School of Information Technology (SoIT), RGPV
                </span>
              </div>
            </div>

            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-gray-700 hover:bg-slate-200 transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to Articles</span>
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
