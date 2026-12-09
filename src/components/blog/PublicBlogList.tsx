'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Search,
  Calendar,
  User,
  ArrowRight,
  BookOpen,
  Filter,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  FileQuestion,
  ArrowUpRight,
  ChevronDown,
} from 'lucide-react';
import type { ApprovedBlog } from '@/lib/blog/googleSheetsBlogFetcher';

interface PublicBlogListProps {
  initialBlogs: ApprovedBlog[];
  googleFormUrl: string;
}

const CATEGORIES = [
  'All',
  'Technology',
  'Campus Life',
  'Research',
  'Placements',
  'Events',
  'Opinion',
  'Tutorial',
  'Other',
];

// Curated campus visual covers for the 3D marquee strip if blogs list is small or loading
const FALLBACK_STRIP_ITEMS = [
  {
    id: 'strip-1',
    title: 'Architecting Real-Time Edge AI on RISC-V Silicon',
    author: 'Aman Sharma',
    category: 'Technology',
    coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
    slug: 'architecting-edge-ai-with-risc-v',
  },
  {
    id: 'strip-2',
    title: 'From SoIT to AWS: Distributed Systems Design Roadmap',
    author: 'Ankit Malviya',
    category: 'Placements',
    coverImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    slug: 'from-soit-to-aws-distributed-systems-roadmap',
  },
  {
    id: 'strip-3',
    title: '36 Hours Without Sleep: State Hackathon Winners',
    author: 'Priya Nair',
    category: 'Events',
    coverImage: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
    slug: 'hackmp-first-place-resq-mesh-decentralized-network',
  },
  {
    id: 'strip-4',
    title: 'Zero-Knowledge Proofs in Campus Identity Verification',
    author: 'Sneha Patel',
    category: 'Research',
    coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
    slug: 'zero-knowledge-cryptography-explained-plain-english',
  },
  {
    id: 'strip-5',
    title: 'A Week in the Life of a Computer Science Major',
    author: 'Rohan Verma',
    category: 'Campus Life',
    coverImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
    slug: 'coffee-code-and-sunset-benches-campus-life-at-soit',
  },
  {
    id: 'strip-6',
    title: 'Scaling WebSocket Clusters to 100k Concurrent Connections',
    author: 'Dr. Rajesh Sharma',
    category: 'Tutorial',
    coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    slug: 'scaling-web-sockets-for-100k-concurrent-connections',
  },
  {
    id: 'strip-7',
    title: 'Why Every Engineering Undergrad Should Open Source Projects',
    author: 'Kavita Joshi',
    category: 'Opinion',
    coverImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
    slug: 'why-every-engineering-undergrad-should-contribute-to-oss',
  },
];

export default function PublicBlogList({ initialBlogs, googleFormUrl }: PublicBlogListProps) {
  const [blogs, setBlogs] = useState<ApprovedBlog[]>(initialBlogs || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Client-side refresh / retry
  const handleRefresh = async () => {
    setIsLoading(true);
    setHasError(false);
    setErrorMessage('');

    try {
      const res = await fetch('/api/blogs', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error(`Failed to load blogs (status ${res.status})`);
      }
      const data = await res.json();
      if (data && Array.isArray(data.blogs)) {
        setBlogs(data.blogs);
      } else {
        throw new Error('Malformed blog data received.');
      }
    } catch (err) {
      setHasError(true);
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to connect to the blog service.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        blog.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.author.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [blogs, selectedCategory, searchQuery]);

  // Strip items source for 3D marquee
  const marqueeItems = useMemo(() => {
    if (blogs && blogs.length >= 4) {
      return blogs.slice(0, 8);
    }
    return FALLBACK_STRIP_ITEMS;
  }, [blogs]);

  // Duplicate items for continuous loop
  const loopItems = useMemo(() => [...marqueeItems, ...marqueeItems], [marqueeItems]);

  const cardHeights = ['h-60 sm:h-68', 'h-52 sm:h-60', 'h-64 sm:h-76', 'h-56 sm:h-64'];

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#121110] pb-24">
      {/* ── SLIDE 1: FULL VIEWPORT HERO ENTRANCE (Centered & Spacious) ── */}
      <section className="relative overflow-hidden bg-[#FAF6EE] min-h-[calc(100vh-5rem)] flex flex-col justify-between items-center py-8 sm:py-12 border-b border-black/5">
        {/* Decorative subtle ambient glows */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 size-[650px] rounded-full bg-[#FFB800]/8 blur-3xl" />
        <div className="pointer-events-none absolute top-1/3 -right-24 size-80 rounded-full bg-[#E10613]/5 blur-3xl" />

        {/* Top Tag: Refined publication status */}
        <div className="w-full text-center pt-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200/90 bg-white/70 backdrop-blur-md px-4 py-1.5 text-[11px] sm:text-xs font-semibold text-neutral-600 shadow-2xs">
            <span className="flex size-2 rounded-full bg-[#E10613] animate-pulse" />
            <span>Open Access Campus Technical Publishing</span>
          </div>
        </div>

        {/* Center Main Block: Heading, Subtext, CTA */}
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-5xl my-auto py-8">
          {/* Heading: Centered, 2 lines, tight letter spacing, Navy #0B0080 with Yellow #FFB800 highlight */}
          <div className="relative">
            {/* Hand-written touch 1: "Ideas start here" with curved hand-drawn SVG arrow */}
            <div className="hidden lg:block absolute -top-12 -left-12 xl:-left-20 text-left rotate-[-7deg] select-none pointer-events-none">
              <div className="flex items-end gap-1.5">
                <span
                  style={{ fontFamily: "'Caveat', cursive, -apple-system, sans-serif" }}
                  className="font-caveat text-[26px] sm:text-3xl font-bold text-[#0B0080] tracking-wide"
                >
                  Ideas start here
                </span>
                <svg
                  className="w-12 h-10 text-[#0B0080] translate-y-2 fill-none stroke-current stroke-[2.4] stroke-linecap-round stroke-linejoin-round"
                  viewBox="0 0 60 50"
                >
                  <path
                    className="animate-draw-arrow"
                    d="M5 10 C 25 15, 35 30, 48 42 M 40 40 L 48 42 L 49 32"
                  />
                </svg>
              </div>
            </div>

            <h1 className="font-poppins text-4xl sm:text-6xl md:text-7xl font-extrabold text-[#0B0080] tracking-tight leading-[1.08] max-w-4xl mx-auto">
              School of Information <br className="hidden sm:inline" />
              <span className="relative inline-block mt-1 sm:mt-0">
                <span className="relative z-10 text-[#0B0080]">Technology Blog</span>
                {/* Yellow highlight behind / under "Technology Blog" */}
                <span className="absolute bottom-1 sm:bottom-2 left-0 right-0 h-3 sm:h-4.5 bg-[#FFB800]/40 -rotate-1 rounded-sm -z-0" />
              </span>
            </h1>
          </div>

          {/* Subtext: Centered, muted gray, max-width ~620px */}
          <p className="mt-5 text-sm sm:text-base md:text-lg text-neutral-600 max-w-[620px] mx-auto leading-relaxed font-jakarta">
            Discover breakthrough projects, AI research papers, student developer experiences, and academic achievements from the SoIT campus community.
          </p>

          {/* "Submit Your Blog" button + Refresh Icon Button with Hand-written touch ("It's free!") */}
          <div className="mt-8 sm:mt-10 flex items-center justify-center gap-3.5 relative">
            <div className="relative inline-block">
              {/* Red CTA button with dashed ring, soft shadow, hover lift */}
              <a
                href={googleFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center gap-2.5 rounded-full bg-[#E10613] px-8 py-4 text-xs sm:text-sm font-extrabold text-white shadow-xl shadow-[#E10613]/25 ring-2 ring-dashed ring-[#E10613]/60 ring-offset-4 ring-offset-[#FAF6EE] hover:bg-[#c90510] hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#E10613]/35 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                <span>Submit Your Blog</span>
                <ExternalLink className="size-4" />
              </a>

              {/* Hand-written touch 2: "It's free" with hand-drawn SVG arrow */}
              <div className="absolute top-1/2 -right-28 sm:-right-32 -translate-y-1/2 text-left rotate-[6deg] select-none pointer-events-none hidden xs:flex items-center gap-1">
                <svg
                  className="w-8 h-8 text-[#E10613] fill-none stroke-current stroke-[2.4] stroke-linecap-round stroke-linejoin-round"
                  viewBox="0 0 40 40"
                >
                  <path
                    className="animate-draw-arrow"
                    d="M 35 15 C 25 15, 12 18, 6 25 M 6 25 L 14 20 M 6 25 L 12 30"
                  />
                </svg>
                <span
                  style={{ fontFamily: "'Caveat', cursive, -apple-system, sans-serif" }}
                  className="font-caveat text-[26px] sm:text-3xl font-bold text-[#E10613] tracking-wide whitespace-nowrap"
                >
                  It's free!
                </span>
              </div>
            </div>

            {/* Refresh Button beside CTA */}
            <button
              onClick={handleRefresh}
              disabled={isLoading}
              title="Refresh blogs"
              className="rounded-full border border-neutral-300 bg-white/90 p-4 text-neutral-700 hover:border-neutral-900 hover:text-neutral-900 shadow-sm hover:scale-105 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`size-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Micro Feature / Social Proof Pills filling empty space cleanly */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs font-semibold text-neutral-500">
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              <span>Peer-Reviewed Quality</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-[#0B0080]" />
              <span>Student & Faculty Voices</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-[#FFB800]" />
              <span>Free Campus Publishing</span>
            </div>
          </div>
        </div>

        {/* Bottom of Slide 1: Smooth Scroll Indicator into Slide 2 */}
        <div className="w-full text-center pb-2">
          <a
            href="#campus-gallery"
            className="inline-flex flex-col items-center gap-1 text-[11px] font-semibold text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer group"
          >
            <span>Explore Campus Gallery & Stories</span>
            <span className="p-1 rounded-full bg-white/80 border border-neutral-200 group-hover:border-neutral-400 transition-colors">
              <ChevronDown className="size-3.5 text-neutral-600 animate-bounce" />
            </span>
          </a>
        </div>
      </section>

      {/* ── SLIDE 2: IMAGES STRIP + SEARCH + POST GRID ── */}
      <section id="campus-gallery" className="pt-10 sm:pt-14 pb-20">
        {/* 3D CURVED IMAGE STRIP (Starts right at the top of Slide 2!) */}
        <div className="w-full overflow-hidden perspective-container select-none mb-12 sm:mb-16">
          {/* Gradient fade edge masks */}
          <div className="pointer-events-none absolute left-0 inset-y-0 z-20 w-16 sm:w-32 bg-gradient-to-r from-[#FAF6EE] via-[#FAF6EE]/80 to-transparent" />
          <div className="pointer-events-none absolute right-0 inset-y-0 z-20 w-16 sm:w-32 bg-gradient-to-l from-[#FAF6EE] via-[#FAF6EE]/80 to-transparent" />

          <div className="animate-marquee-smooth flex items-center gap-5 sm:gap-7 px-6 py-2">
            {loopItems.map((item, index) => {
              const heightClass = cardHeights[index % cardHeights.length];
              const tiltAngles = [-12, -6, 0, 8, 12, 6, -4, -10];
              const tiltY = tiltAngles[index % tiltAngles.length];

              return (
                <Link
                  key={`${item.id}-${index}`}
                  href={`/blog/${item.slug}`}
                  className={`group relative shrink-0 w-52 sm:w-64 md:w-72 ${heightClass} cursor-pointer rounded-2xl sm:rounded-3xl overflow-hidden bg-neutral-900 shadow-xl shadow-neutral-950/15 transition-all duration-500 hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:z-30 border border-black/5 block`}
                  style={{
                    transform: `perspective(800px) rotateY(${tiltY}deg)`,
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {/* Cover Image */}
                  {item.coverImage ? (
                    <Image
                      src={item.coverImage}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 240px, 300px"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                      unoptimized={item.coverImage.startsWith('http') || item.coverImage.startsWith('data:')}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-400">
                      <BookOpen className="size-10 stroke-[1.5]" />
                    </div>
                  )}

                  {/* Gradient Scrim */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent transition-opacity duration-300" />

                  {/* Category Pill */}
                  <div className="absolute top-3.5 left-3.5 z-10">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/20 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white border border-white/30">
                      <span className="size-1.5 rounded-full bg-[#E10613]" />
                      {item.category}
                    </span>
                  </div>

                  {/* Hover indicator */}
                  <div className="absolute top-3.5 right-3.5 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="flex size-7 items-center justify-center rounded-full bg-white text-neutral-900 shadow-md">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </div>

                  {/* Card Footer Info */}
                  <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 z-10 flex flex-col justify-end text-white">
                    <p className="text-[11px] font-medium text-white/80 mb-1 flex items-center gap-1.5">
                      <span>{item.author}</span>
                    </p>
                    <h4 className="font-jakarta text-xs sm:text-sm font-bold text-white line-clamp-2 leading-snug drop-shadow-xs group-hover:text-[#FFB800] transition-colors">
                      {item.title}
                    </h4>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* ── FLOATING SEARCH & FILTER BAR ── */}
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Search and Filters Bar: Navy #0B0080 for active chip */}
          <div className="rounded-3xl border border-black/10 bg-white/95 p-4 sm:p-5 shadow-xl shadow-slate-300/40 mb-10 flex flex-col md:flex-row gap-4 items-center justify-between backdrop-blur-md">
            <div className="relative w-full md:w-96">
              <Search className="size-4 text-gray-400 absolute left-4 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search published articles, topics, or authors..."
                className="w-full rounded-2xl border border-gray-200 bg-slate-50/70 pl-11 pr-4 py-2.5 text-xs text-gray-800 outline-none focus:border-[#0B0080] focus:bg-white focus:ring-2 focus:ring-[#0B0080]/10 transition-all font-jakarta"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${selectedCategory === category
                      ? 'bg-[#0B0080] text-white shadow-xs'
                      : 'bg-slate-50 text-gray-600 hover:bg-slate-100 border border-gray-200'
                    }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* LOADING STATE */}
          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-4"
                >
                  <div className="h-48 w-full rounded-2xl bg-slate-200" />
                  <div className="h-4 w-1/3 rounded-md bg-slate-200" />
                  <div className="h-6 w-3/4 rounded-md bg-slate-200" />
                  <div className="h-14 w-full rounded-md bg-slate-100" />
                </div>
              ))}
            </div>
          )}

          {/* ERROR STATE WITH RETRY */}
          {!isLoading && hasError && (
            <div className="rounded-3xl border border-rose-200 bg-rose-50/80 p-8 sm:p-12 text-center max-w-xl mx-auto my-8">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 mb-4">
                <AlertCircle className="size-7" />
              </div>
              <h3 className="font-poppins text-lg font-bold text-gray-900">
                Unable to Load Articles
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-gray-600 leading-relaxed">
                {errorMessage || 'There was a temporary problem retrieving published articles.'}
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  onClick={handleRefresh}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B0080] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#0B0080]/90 transition-all cursor-pointer"
                >
                  <RefreshCw className="size-3.5" />
                  <span>Retry Connection</span>
                </button>
              </div>
            </div>
          )}

          {/* EMPTY STATE */}
          {!isLoading && !hasError && filteredBlogs.length === 0 && (
            <div className="rounded-3xl border border-dashed border-gray-300 bg-white p-12 text-center max-w-lg mx-auto my-12 shadow-sm">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-4">
                <FileQuestion className="size-8 text-[#0B0080]/60" />
              </div>
              <h3 className="font-poppins text-lg font-bold text-gray-900">
                No Approved Blogs Found
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-gray-500 leading-relaxed">
                {searchQuery || selectedCategory !== 'All'
                  ? 'No published articles match your current search criteria or category filter.'
                  : 'No approved blogs have been published yet. Be the first student to submit an article!'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {(searchQuery || selectedCategory !== 'All') && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                    }}
                    className="rounded-xl border border-gray-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
                <a
                  href={googleFormUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#E10613] px-5 py-2 text-xs font-bold text-white hover:bg-[#c90510] shadow-sm cursor-pointer"
                >
                  <span>Submit Your Blog</span>
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* BLOG GRID: Responsive grid of published post cards (3 columns desktop, 1 mobile) */}
          {!isLoading && !hasError && filteredBlogs.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBlogs.map((blog) => {
                const formattedDate = new Date(blog.publishedAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });

                return (
                  <article
                    key={blog.id}
                    className="group flex flex-col rounded-3xl border border-gray-100 bg-white p-5 shadow-lg shadow-slate-200/40 hover:shadow-xl hover:border-gray-200 transition-all duration-300"
                  >
                    {/* Cover Image */}
                    <Link href={`/blog/${blog.slug}`} className="block relative h-48 w-full rounded-2xl overflow-hidden bg-slate-100 mb-4">
                      {blog.coverImage ? (
                        <Image
                          src={blog.coverImage}
                          alt={blog.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          unoptimized={blog.coverImage.startsWith('http')}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
                          <BookOpen className="size-10 stroke-[1.5]" />
                        </div>
                      )}
                      <span className="absolute top-3 left-3 rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-white uppercase tracking-wider">
                        {blog.category}
                      </span>
                    </Link>

                    {/* Metadata Header */}
                    <div className="flex items-center gap-3 text-[11px] text-gray-500 mb-2">
                      <span className="inline-flex items-center gap-1">
                        <User className="size-3 text-[#0B0080]" />
                        <span className="font-medium text-gray-700 truncate max-w-[140px]">
                          {blog.author}
                        </span>
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="size-3" />
                        <span>{formattedDate}</span>
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="font-poppins text-base font-bold text-gray-900 group-hover:text-[#0B0080] transition-colors line-clamp-2 leading-snug">
                      <Link href={`/blog/${blog.slug}`}>
                        {blog.title}
                      </Link>
                    </h3>

                    {/* Excerpt */}
                    <p className="mt-2 text-xs text-gray-600 line-clamp-3 leading-relaxed flex-1">
                      {blog.excerpt}
                    </p>

                    {/* Read More Link */}
                    <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <Link
                        href={`/blog/${blog.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B0080] hover:text-[#0B0080]/80 transition-colors"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
