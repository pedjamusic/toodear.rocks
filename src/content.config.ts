import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const discography = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/discography" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number(),
      cover: image(),
      coverAlt: z.string(),
      coverCaption: z.string(),
    }),
});

export const collections = { discography };
