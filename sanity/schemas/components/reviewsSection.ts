import { defineField, defineType } from "sanity";

/**
 * Customer reviews from the Shopify Partner Directory.
 * The reviews themselves live in lib/reviews.ts (imported from the directory export);
 * this block controls copy and placement. Leave a field empty to use the built-in default.
 */
export const reviewsSection = defineType({
  name: "reviewsSection",
  title: "Customer reviews",
  type: "object",
  fields: [
    defineField({ name: "eyebrow", title: "Eyebrow", type: "string", description: "Default: Shopify Partner Directory" }),
    defineField({ name: "title", title: "Title", type: "string" }),
    defineField({ name: "subtitle", title: "Subtitle", type: "text", rows: 2 }),
    defineField({
      name: "featuredReviewer",
      title: "Featured reviewer",
      type: "string",
      description: "Store name exactly as in the review list. Default: Linda Johansen Skincare",
    }),
    defineField({ name: "ctaText", title: "Button text", type: "string" }),
    defineField({ name: "ctaLink", title: "Button link", type: "string", description: "Default: the contact page" }),
  ],
  preview: {
    select: { title: "title" },
    prepare({ title }) {
      return { title: title || "Customer reviews", subtitle: "Shopify Partner Directory" };
    },
  },
});
