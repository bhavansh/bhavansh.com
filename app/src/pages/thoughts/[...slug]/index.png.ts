import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { renderOgImage } from "@/utils/ogImage";
import { getPostSlug } from "@/utils/getPostPaths";
import config from "@/config";

export async function getStaticPaths() {
  if (!config.features.dynamicOgImage) {
    return [];
  }

  const thoughts = await getCollection("thoughts").then(p =>
    p.filter(({ data }) => !data.draft && !data.ogImage)
  );

  return thoughts.map(post => ({
    params: { slug: getPostSlug(post.id, post.filePath, "thoughts") },
    props: post,
  }));
}

export const GET: APIRoute = async ({ props }) => {
  if (!config.features.dynamicOgImage) {
    return new Response(null, { status: 404, statusText: "Not found" });
  }

  return renderOgImage({
    title: props.data.title,
    label: "Thoughts",
    byline: props.data.author,
  });
};
