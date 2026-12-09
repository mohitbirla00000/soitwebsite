export const BLOG_CATEGORIES = [
  'Technology',
  'Campus Life',
  'Research',
  'Placements',
  'Events',
  'Opinion',
  'Tutorial',
  'Other',
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export type WorkflowStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'REJECTED'
  | 'APPROVED'
  | 'PUBLISHING'
  | 'PUBLISHED'
  | 'PUBLISH_FAILED';

export type ReviewStatus = WorkflowStatus | 'Pending Review' | 'Changes Required';
export type BlogSubmissionRecord = PendingSubmissionRecord;

/** Structured content block for safe React rendering */
export interface ContentBlock {
  type: 'paragraph' | 'heading' | 'quote' | 'list' | 'image';
  text?: string;
  level?: 2 | 3 | 4;
  items?: string[];
  url?: string;
  caption?: string;
}

/** Payload sent by student submission form */
export interface StudentSubmissionPayload {
  studentName: string;
  studentEmail: string;
  title: string;
  category: BlogCategory;
  shortDescription: string;
  content: string; // raw input or markdown/HTML string that gets parsed into blocks
  coverImageUrl?: string;
  supportingImageUrls?: string[];
  confirmedOriginality: boolean;
}

/** Private pending submission record stored on secure server */
export interface PendingSubmissionRecord {
  id: string; // e.g. "SOIT-BLOG-1792019482-A8F"
  slug: string;
  studentName: string;
  studentEmail: string; // strictly confidential, never published
  title: string;
  category: BlogCategory;
  shortDescription: string;
  contentRaw: string;
  contentBlocks: ContentBlock[];
  coverImageUrl?: string;
  supportingImageUrls?: string[];
  submissionTimestamp: string; // ISO 8601
  status: WorkflowStatus;
  reviewerEmail?: string;
  reviewTimestamp?: string;
  rejectionReason?: string;
  githubFilePath?: string;
  publishedAt?: string;
  publishingError?: string;
  confirmedOriginality: boolean;
}

/** Published blog post structure (stored in GitHub blogs/*.json) */
export interface PublishedBlogPost {
  id: string;
  title: string;
  slug: string;
  author: string; // Student name only, NO email
  category: BlogCategory;
  publishedAt: string; // ISO 8601
  excerpt: string;
  coverImage: string | null;
  supportingImages?: string[];
  content: ContentBlock[];
}

/** Published index schema (stored in GitHub index.json) */
export interface PublishedBlogIndex {
  blogs: Array<{
    id: string;
    title: string;
    slug: string;
    author: string;
    category: BlogCategory;
    publishedAt: string;
    excerpt: string;
    coverImage: string | null;
  }>;
}

/** Google Sheets metadata row schema */
export interface SheetTrackingRow {
  blogId: string;
  title: string;
  author: string;
  authorEmail: string;
  category: string;
  submissionTimestamp: string;
  workflowStatus: WorkflowStatus;
  reviewerEmail: string;
  reviewTimestamp: string;
  rejectionReason: string;
  githubFilePath: string;
  publicationTimestamp: string;
  publishingError: string;
}
