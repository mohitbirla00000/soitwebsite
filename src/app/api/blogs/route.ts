import { NextResponse } from 'next/server';
import { getApprovedBlogs, getApprovedBlogBySlug } from '@/lib/blog/googleSheetsBlogFetcher';

export const dynamic = 'force-dynamic';

/**
 * GET /api/blogs
 * Public endpoint to fetch Student Council APPROVED blogs from the private Google Sheet.
 * - Excludes PENDING and REJECTED submissions
 * - Never returns student emails or private form fields
 * - Supports ?slug=<slug> for single article lookup
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');

    // 1. Single article query by slug
    if (slug) {
      const blog = await getApprovedBlogBySlug(slug);

      if (!blog) {
        return NextResponse.json(
          {
            success: false,
            error: 'Approved blog article not found.',
          },
          {
            status: 404,
            headers: {
              'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
            },
          }
        );
      }

      return NextResponse.json(
        {
          success: true,
          blog,
        },
        {
          status: 200,
          headers: {
            'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
          },
        }
      );
    }

    // 2. Full feed of approved blogs
    const blogs = await getApprovedBlogs();

    return NextResponse.json(
      {
        success: true,
        count: blogs.length,
        blogs,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        },
      }
    );
  } catch (error) {
    console.error('[API /api/blogs] Error handling request:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve published blogs. Please try again shortly.',
      },
      { status: 500 }
    );
  }
}

/**
 * Handle unsupported HTTP methods
 */
export async function POST() {
  return NextResponse.json(
    { error: 'Method Not Allowed. This public endpoint only supports GET.' },
    { status: 405, headers: { Allow: 'GET' } }
  );
}

export async function PUT() {
  return NextResponse.json(
    { error: 'Method Not Allowed. This public endpoint only supports GET.' },
    { status: 405, headers: { Allow: 'GET' } }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: 'Method Not Allowed. This public endpoint only supports GET.' },
    { status: 405, headers: { Allow: 'GET' } }
  );
}
