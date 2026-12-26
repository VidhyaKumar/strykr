import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { apps } from './apps';

export const collections = {
  notes: defineCollection({
    loader: glob({ pattern: '**/*.mdx', base: './src/content/notes' }),
    schema: z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      category: z.string(),
      app: z.enum(Object.keys(apps) as [keyof typeof apps, ...(keyof typeof apps)[]]).optional(),
    }),
  }),
};
