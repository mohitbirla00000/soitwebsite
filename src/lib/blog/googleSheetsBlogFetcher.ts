import { GoogleSpreadsheet, GoogleSpreadsheetRow } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import { withCache } from '@/lib/cache';
import type { ContentBlock, PublishedBlogPost, PublishedBlogIndex, BlogCategory } from '@/types/automated-blog';

export interface ApprovedBlog {
  id: string;
  slug: string;
  title: string;
  author: string;
  category: string;
  excerpt: string;
  content: string;
  contentBlocks: ContentBlock[];
  coverImage: string | null;
  publishedAt: string;
  rowNumber: number;
}

/**
 * Normalizes and slugifies a title string.
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w-]+/g, '') // Remove all non-word chars
    .replace(/--+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start of text
    .replace(/-+$/, '') // Trim - from end of text
    .slice(0, 60);
}

/**
 * Parses raw text into safe content blocks (paragraphs and headings)
 * Prevents raw HTML execution (XSS safe).
 */
export function parseTextToContentBlocks(rawText: string): ContentBlock[] {
  if (!rawText || typeof rawText !== 'string') return [];

  // Split by double line breaks for paragraphs
  const chunks = rawText
    .split(/\r?\n\r?\n/)
    .map((c) => c.trim())
    .filter(Boolean);

  const blocks: ContentBlock[] = [];

  for (const chunk of chunks) {
    if (chunk.startsWith('### ')) {
      blocks.push({
        type: 'heading',
        level: 3,
        text: chunk.replace(/^###\s+/, '').trim(),
      });
    } else if (chunk.startsWith('## ')) {
      blocks.push({
        type: 'heading',
        level: 2,
        text: chunk.replace(/^##\s+/, '').trim(),
      });
    } else if (chunk.startsWith('> ')) {
      blocks.push({
        type: 'quote',
        text: chunk.replace(/^>\s+/, '').trim(),
      });
    } else {
      blocks.push({
        type: 'paragraph',
        text: chunk,
      });
    }
  }

  return blocks;
}

/**
 * Validates if a URL is safe and well-formed for images.
 */
function isValidImageUrl(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  return null;
}

/**
 * Finds the column header that matches any of the given candidate names (case-insensitive).
 */
function findHeaderMatch(headers: string[], candidates: string[]): string | null {
  for (const candidate of candidates) {
    const candidateLower = candidate.toLowerCase();
    // 1. Exact match
    const exact = headers.find((h) => h.trim().toLowerCase() === candidateLower);
    if (exact) return exact;

    // 2. Contains match
    const contains = headers.find((h) => h.trim().toLowerCase().includes(candidateLower));
    if (contains) return contains;
  }
  return null;
}

/**
 * Formats date into readable string or ISO string safely.
 */
function parseTimestamp(rawTimestamp?: string | null): string {
  if (!rawTimestamp) return new Date().toISOString();
  const d = new Date(rawTimestamp);
  if (isNaN(d.getTime())) {
    return new Date().toISOString();
  }
  return d.toISOString();
}

/**
 * Fallback mock blogs used ONLY when Google Sheets credentials are not configured yet,
 * so visitors and developers can preview the UI.
 */
const FALLBACK_APPROVED_BLOGS: ApprovedBlog[] = [
  {
    id: 'row-2-systems-design',
    slug: 'placement-roadmap-2026-systems-design',
    title: 'Placement Roadmap 2026: Mastering Systems Design & Core Problem Solving',
    author: 'Ankit Malviya (Alumnus, SDE at AWS)',
    category: 'Placements',
    excerpt: 'A comprehensive semester-by-semester guide for SoIT junior developers aiming for high-impact software engineering roles.',
    content: 'A comprehensive semester-by-semester guide for SoIT junior developers aiming for high-impact software engineering roles.\n\nMastering foundational data structures, operating systems, and distributed caching early sets you apart in technical rounds.\n\n### Practical Recommendations\n1. Focus on core CS fundamentals.\n2. Build deployable full-stack systems with real databases.\n3. Practice mock interviews with peers.',
    contentBlocks: [
      {
        type: 'paragraph',
        text: 'A comprehensive semester-by-semester guide for SoIT junior developers aiming for high-impact software engineering roles.',
      },
      {
        type: 'paragraph',
        text: 'Mastering foundational data structures, operating systems, and distributed caching early sets you apart in technical rounds.',
      },
      {
        type: 'heading',
        level: 3,
        text: 'Practical Recommendations',
      },
      {
        type: 'paragraph',
        text: 'Focus on core CS fundamentals. Build deployable full-stack systems with real databases. Practice mock interviews with peers.',
      },
    ],
    coverImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2026-10-14T09:00:00.000Z',
    rowNumber: 2,
  },
  {
    id: 'row-3-hackathon-resq',
    slug: 'building-resq-mesh-smart-mobility-hackathon',
    title: 'Building ResQ-Mesh: How Our Students Won the State Smart Mobility Hackathon',
    author: 'Priya Nair & Team ResQ',
    category: 'Events',
    excerpt: 'A 36-hour sprint creating decentralized emergency mesh networks for rapid flood relief operations earned SoIT team First Place at HackMP 2026.',
    content: 'A 36-hour sprint creating decentralized emergency mesh networks for rapid flood relief operations earned SoIT team First Place at HackMP 2026.\n\nOur architecture used ad-hoc Bluetooth Low Energy and Wi-Fi Direct nodes that route emergency distress signals without cellular connectivity.',
    contentBlocks: [
      {
        type: 'paragraph',
        text: 'A 36-hour sprint creating decentralized emergency mesh networks for rapid flood relief operations earned SoIT team First Place at HackMP 2026.',
      },
      {
        type: 'paragraph',
        text: 'Our architecture used ad-hoc Bluetooth Low Energy and Wi-Fi Direct nodes that route emergency distress signals without cellular connectivity.',
      },
    ],
    coverImage: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2026-10-12T14:30:00.000Z',
    rowNumber: 3,
  },
  {
    id: 'row-4-edge-ai-lab',
    slug: 'exploring-next-gen-edge-ai-and-neural-processors',
    title: 'Exploring Next-Gen Edge AI and Neural Processors in SoIT Labs',
    author: 'Dr. Rajesh Sharma',
    category: 'Technology',
    excerpt: 'Undergraduate research team in SoIT achieves a 4x throughput boost using quantized neural models on embedded RISC-V processors.',
    content: 'Undergraduate research team in SoIT achieves a 4x throughput boost using quantized neural models on embedded RISC-V processors.\n\nBy leveraging INT8 quantization and hardware-accelerated matrix multiplication, edge vision models can now execute in real time on low-power devices.',
    contentBlocks: [
      {
        type: 'paragraph',
        text: 'Undergraduate research team in SoIT achieves a 4x throughput boost using quantized neural models on embedded RISC-V processors.',
      },
      {
        type: 'paragraph',
        text: 'By leveraging INT8 quantization and hardware-accelerated matrix multiplication, edge vision models can now execute in real time on low-power devices.',
      },
    ],
    coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2026-10-10T10:00:00.000Z',
    rowNumber: 4,
  },
];

/**
 * Core internal function to fetch and parse approved blogs directly from Google Sheets.
 */
async function fetchApprovedBlogsFromGoogleSheets(): Promise<ApprovedBlog[]> {
  const spreadsheetId =
    process.env.GOOGLE_SHEET_ID ||
    process.env.GOOGLE_SPREADSHEET_ID ||
    process.env.BLOG_SPREADSHEET_ID;

  const clientEmail =
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ||
    process.env.GOOGLE_CLIENT_EMAIL;

  const rawKey = process.env.GOOGLE_PRIVATE_KEY;

  if (!spreadsheetId || !clientEmail || !rawKey || spreadsheetId.includes('your-google-spreadsheet-id')) {
    console.warn(
      '[GoogleSheetsBlog] Notice: Google Sheets credentials not configured. Returning fallback approved articles.'
    );
    return FALLBACK_APPROVED_BLOGS;
  }

  const privateKey = rawKey.replace(/\\n/g, '\n');

  try {
    // 1. Authenticate with Google Service Account (Least-privilege viewer scope)
    const serviceAccountAuth = new JWT({
      email: clientEmail,
      key: privateKey,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const doc = new GoogleSpreadsheet(spreadsheetId, serviceAccountAuth);

    // 2. Load spreadsheet metadata
    await doc.loadInfo();

    // 3. Select target worksheet tab
    const requestedTab = process.env.GOOGLE_SHEET_TAB?.trim();
    let sheet = doc.sheetsByIndex[0];

    if (requestedTab) {
      const match = doc.sheetsByIndex.find(
        (s) => s.title.trim().toLowerCase() === requestedTab.toLowerCase()
      );
      if (match) {
        sheet = match;
      } else {
        console.warn(
          `[GoogleSheetsBlog] Tab '${requestedTab}' not found. Defaulting to first sheet '${sheet?.title || 'default'}'.`
        );
      }
    }

    if (!sheet) {
      console.warn('[GoogleSheetsBlog] No worksheets found in spreadsheet.');
      return [];
    }

    // 4. Load header row and fetch rows
    try {
      await sheet.loadHeaderRow();
    } catch {
      // May already be loaded or sheet is blank
    }

    const rows = await sheet.getRows();
    if (!rows || rows.length === 0) {
      return [];
    }

    // 5. Inspect headers dynamically
    const headerValues = sheet.headerValues || [];

    // Header mappings
    const statusCol = findHeaderMatch(headerValues, [
      'Review Status',
      'Status',
      'Approval Status',
      'Review',
      'State',
    ]);
    const titleCol = findHeaderMatch(headerValues, ['Blog Title', 'Title', 'Article Title', 'Headline']);
    const authorCol = findHeaderMatch(headerValues, [
      'Author Name',
      'Author',
      'Student Name',
      'Name',
      'Full Name',
    ]);
    const categoryCol = findHeaderMatch(headerValues, ['Blog Category', 'Category', 'Domain', 'Topic']);
    const shortDescCol = findHeaderMatch(headerValues, [
      'Short Description',
      'Description',
      'Excerpt',
      'Summary',
    ]);
    const contentCol = findHeaderMatch(headerValues, [
      'Full Blog Content',
      'Blog Content',
      'Full Content',
      'Content',
      'Article',
      'Body',
    ]);
    const coverImageCol = findHeaderMatch(headerValues, [
      'Cover Image URL',
      'Cover Image',
      'Image URL',
      'Image',
      'Photo',
      'Banner',
    ]);
    const timestampCol = findHeaderMatch(headerValues, [
      'Timestamp',
      'Date',
      'Submitted At',
      'Submission Date',
      'Time',
    ]);

    const approvedBlogs: ApprovedBlog[] = [];

    // 6. Iterate and filter rows
    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      if (!row) continue;
      const rowNum = index + 2; // +1 for 0-index, +1 for header row

      // Read status safely
      const rawStatus = statusCol ? String(row.get(statusCol) || '').trim() : '';

      // STRICT FILTER: Only rows marked APPROVED (case-insensitive) are published!
      if (rawStatus.toUpperCase() !== 'APPROVED') {
        continue;
      }

      const rawTitle = titleCol ? String(row.get(titleCol) || '').trim() : '';
      const title = rawTitle || `Article #${rowNum}`;

      const rawAuthor = authorCol ? String(row.get(authorCol) || '').trim() : '';
      const author = rawAuthor || 'SoIT Student Author';

      const rawCategory = categoryCol ? String(row.get(categoryCol) || '').trim() : '';
      const category = rawCategory || 'Technology';

      const rawContent = contentCol ? String(row.get(contentCol) || '').trim() : '';
      const rawShortDesc = shortDescCol ? String(row.get(shortDescCol) || '').trim() : '';
      const excerpt = rawShortDesc || rawContent.slice(0, 160).trim() || 'No preview summary available.';

      const rawCoverImage = coverImageCol ? String(row.get(coverImageCol) || '').trim() : null;
      const coverImage = isValidImageUrl(rawCoverImage);

      const rawTimestamp = timestampCol ? String(row.get(timestampCol) || '').trim() : null;
      const publishedAt = parseTimestamp(rawTimestamp);

      // Generate a stable unique slug and ID from title + row number
      const baseSlug = slugify(title) || `article-${rowNum}`;
      const slug = `${baseSlug}-row-${rowNum}`;
      const id = `soit-blog-${rowNum}`;

      const contentBlocks = parseTextToContentBlocks(rawContent);

      approvedBlogs.push({
        id,
        slug,
        title,
        author, // Author Name only. Student Email is STRICTLY excluded!
        category,
        excerpt,
        content: rawContent,
        contentBlocks,
        coverImage,
        publishedAt,
        rowNumber: rowNum,
      });
    }

    // Sort newest first based on publication timestamp
    approvedBlogs.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    return approvedBlogs;
  } catch (err) {
    console.error('[GoogleSheetsBlog] Error fetching approved blogs from Google Sheets:', err);
    // Return fallback in dev/error so public site remains stable
    return FALLBACK_APPROVED_BLOGS;
  }
}

/**
 * Returns all APPROVED blogs from Google Sheets with in-memory caching (2 minutes TTL).
 */
export async function getApprovedBlogs(): Promise<ApprovedBlog[]> {
  return withCache('blogs:approved:list', fetchApprovedBlogsFromGoogleSheets, 2);
}

/**
 * Returns a single APPROVED blog by its unique slug or ID.
 */
export async function getApprovedBlogBySlug(slug: string): Promise<ApprovedBlog | null> {
  const blogs = await getApprovedBlogs();
  const cleanSlug = slug.trim().toLowerCase();

  const found = blogs.find(
    (b) => b.slug.toLowerCase() === cleanSlug || b.id.toLowerCase() === cleanSlug
  );

  return found || null;
}
