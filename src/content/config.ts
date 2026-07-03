import { defineCollection, z } from 'astro:content';

const posts = defineCollection({
  type: 'data',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishedAt: z.string(),
    updatedAt: z.string().optional(),
    tags: z.array(z.string()).default([]),
    series: z.string().optional(),
    kind: z.enum(['html', 'mdx']).default('html'),
    htmlSource: z.string(),
    heroCommand: z.string().optional(),
    featured: z.boolean().default(false),
  }),
});

export const collections = { posts };
