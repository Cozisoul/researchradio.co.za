import { z, defineCollection } from 'astro:content';

const journalCollection = defineCollection({
  type: 'content', 
  schema: z.object({
    title: z.string(),
    // These are the only allowed types. The system will reject anything else.
    type: z.enum(['ESSAY', 'LOG', 'AUDIO', 'CODE', 'VISUAL']),
    date: z.date(),
    // Optional: true means this won't show up in the build
    draft: z.boolean().default(false),
    image: z.string().optional(),
    tags: z.array(z.string()).optional(), // Keeping tags as they are useful/in my previous content
  }),
});

export const collections = {
  'journal': journalCollection,
};
