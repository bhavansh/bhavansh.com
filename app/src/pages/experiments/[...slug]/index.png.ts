import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { renderOgImage } from "@/utils/ogImage";
import config from "@/config";

export async function getStaticPaths() {
  if (!config.features.dynamicOgImage) {
    return [];
  }

  const exps = await getCollection("experiments").then(p =>
    p.filter(({ data }) => !data.draft && !data.cover)
  );

  return exps.map(exp => ({
    params: { slug: exp.id.split("/")[0] },
    props: exp,
  }));
}

export const GET: APIRoute = async ({ props }) => {
  if (!config.features.dynamicOgImage) {
    return new Response(null, { status: 404, statusText: "Not found" });
  }

  return renderOgImage({
    title: props.data.title,
    label: "Project",
    byline: config.site.author,
  });
};
