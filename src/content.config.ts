import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Il CMS può salvare stringhe vuote o null nei campi facoltativi: li trattiamo come assenti.
const opt = z.string().nullish().transform((v) => v || undefined);

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    section: opt,
    order: z.number().nullish(),
    intro: opt,
    hero: z.object({ image: opt, alt: opt, caption: opt }).nullish(),
    documents: z.array(z.object({ title: z.string(), file: z.string() })).nullish(),
    show_contacts: z.boolean().nullish(),
  }),
});

export const collections = { pages };
