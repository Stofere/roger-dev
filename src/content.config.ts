import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const mediaPath = z.string().regex(/^\/[^/\\\s]/, 'Use a path inside public/ that starts with a single "/"');
const positiveInteger = z.number().int().positive();

const highlight = z.strictObject({
  src: mediaPath,
  poster: mediaPath,
  width: positiveInteger,
  height: positiveInteger,
  label: text,
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '*.md' }),
  // Reject typos such as "draf" before they accidentally publish a project.
  schema: z
    .strictObject({
      title: text,
      description: text,
      tools: z.array(text).nonempty(),
      headline: text.optional(),
      summary: text.optional(),
      sourceUrl: z.httpUrl().optional(),
      image: mediaPath.optional(),
      imageAlt: text.optional(),
      result: text.optional(),
      year: positiveInteger.optional(),
      location: text.optional(),
      highlight: highlight.optional(),
      draft: z.boolean().default(false),
    })
    .refine(({ image, imageAlt }) => !image || !!imageAlt, {
      path: ['imageAlt'],
      message: 'Describe the image for people who cannot see it',
    }),
});

// Websites built for clients. They link to the live site and have no article page.
const websites = defineCollection({
  loader: glob({ base: './src/content/websites', pattern: '*.md' }),
  schema: z.strictObject({
    title: text,
    description: text,
    url: z.httpUrl(),
    tools: z.array(text).nonempty(),
    image: mediaPath,
    imageAlt: text,
    year: positiveInteger,
    location: text,
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, websites };
