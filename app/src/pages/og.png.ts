import type { APIRoute } from "astro";
import { renderOgImage } from "@/utils/ogImage";
import config from "@/config";

export const GET: APIRoute = () =>
  renderOgImage({
    title: config.site.title,
    description: "Backend engineer · Pune, India",
    byline: "",
    accentStop: true,
  });
