import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const chapters = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content' }),
  schema: z.object({
    order: z.number().int().nonnegative(),
    title: z.string(),
    label: z.string().optional(),
    group: z.string(),
    kind: z.enum(['hero', 'home-block', 'chapter']).default('chapter'),
    tracked: z.boolean().default(true),
    labs: z.number().int().nonnegative().default(0),
    reviewed: z.iso.date().optional(),
  }),
});

export const collections = { chapters };
