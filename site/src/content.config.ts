import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { readme } from './lib/loader';

export const collections = {
  docs: defineCollection({
    loader: readme(),
    schema: z.object({
      title: z.string(),
      description: z.string().min(1),
      path: z.string(),
      place: z.number(),
      group: z.string(),
      parts: z.array(z.object({ slug: z.string(), text: z.string() })),
    }),
  }),
};
