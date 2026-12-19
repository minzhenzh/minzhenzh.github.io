import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Papers and blog posts. On the home page, entries with `authors` are listed
// under Publications and the rest under Blogs. Each entry also gets a page at
// /work/<id>/ rendered from its Markdown body. Put the overview figure (and any
// figures the body uses) next to the .md file.
const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // Papers: author list in order. Having one makes the entry a publication.
      authors: z.array(z.string()).optional(),
      // One-sentence summary: the project page's lede and meta description.
      summary: z.string().optional(),
      // Short label above the title, e.g. "Blog · WebGL" or "Under review at ACM TOSEM".
      label: z.string(),
      year: z.number().int(),
      // Optional, only for ordering: newer entries come first within the same year.
      date: z.coerce.date().optional(),
      image: image(),
      imageAlt: z.string(),
      // Demos: an MP4 under public/media/ shown on the home row instead of the
      // image (which becomes its poster), playing while hovered. The project
      // page then skips the overview figure; the body has the videos.
      video: z.string().optional(),
      links: z
        .object({
          paper: z.url().optional(),
          code: z.url().optional(),
          demo: z.url().optional(),
        })
        .default({}),
      // Submitted but not yet accepted: the project page shows a PDF link that
      // can't be clicked, marked "(under review)", until links.paper is set.
      underReview: z.boolean().default(false),
      // Shown first under Blogs, whatever its date (Publications sorts by year only).
      pinned: z.boolean().default(false),
      // Kept off the live site (still shown in `npm run dev`). See src/lib/content.ts.
      hidden: z.boolean().default(false),
      // Placeholder entry for previewing the layout. See src/lib/content.ts.
      sample: z.boolean().default(false),
    }),
});

// The box at the top of a project page: background, why we built it, and what
// was hard. Optional; lives next to the entry's figures as <id>/brief.md and
// takes the entry's id.
const briefs = defineCollection({
  loader: glob({
    pattern: '*/brief.md',
    base: './src/content/work',
    generateId: ({ entry }) => entry.replace(/\/brief\.md$/, ''),
  }),
});

export const collections = { work, briefs };
