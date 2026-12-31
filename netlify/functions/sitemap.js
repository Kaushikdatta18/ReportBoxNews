"use strict";

exports.handler = async function () {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;
  const siteUrl = (process.env.SITE_URL || "").replace(/\/+$/, "");

  // Check environment variables
  if (!supabaseUrl || !supabaseKey || !siteUrl) {
    console.error("Missing environment variables.");

    return {
      statusCode: 500,
      headers: {
        "Content-Type": "text/plain; charset=utf-8"
      },
      body: "Missing required environment variables."
    };
  }

  try {
    // Fetch published news from Supabase
    const apiUrl = new URL("/rest/v1/news", supabaseUrl);

    apiUrl.searchParams.set(
      "select",
      "id,slug,created_at"
    );

    apiUrl.searchParams.set(
      "is_published",
      "eq.true"
    );

    apiUrl.searchParams.set(
      "order",
      "created_at.desc"
    );

    const response = await fetch(apiUrl.toString(), {
      method: "GET",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      const errorText = await response.text();

      console.error("Supabase API error:", errorText);

      throw new Error("Could not load published news.");
    }

    const news = await response.json();

    // Escape XML special characters
    function escapeXml(value) {
      return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
    }

    // Generate article URLs
    const urls = news.map((item) => {
      const articleUrl = item.slug
        ? `${siteUrl}/news/${encodeURIComponent(item.slug)}`
        : `${siteUrl}/article.html?id=${encodeURIComponent(item.id)}`;

      const lastModified = item.created_at
        ? new Date(item.created_at).toISOString()
        : new Date().toISOString();

      return `
  <url>
    <loc>${escapeXml(articleUrl)}</loc>
    <lastmod>${lastModified}</lastmod>
  </url>`;
    }).join("");

    // Generate sitemap XML
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${escapeXml(siteUrl + "/")}</loc>
  </url>
  ${urls}
</urlset>`;

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=300"
      },
      body: xml
    };

  } catch (error) {
    console.error("Sitemap generation failed:", error);

    return {
      statusCode: 500,
      headers: {
        "Content-Type": "text/plain; charset=utf-8"
      },
      body: "Sitemap generation failed."
    };
  }
};
