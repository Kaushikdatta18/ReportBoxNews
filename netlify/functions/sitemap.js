exports.handler = async function () {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;
  const siteUrl = process.env.SITE_URL;

  if (!supabaseUrl || !supabaseKey || !siteUrl) {
    return {
      statusCode: 500,
      body: "Missing required environment variables."
    };
  }

  try {
    const response = await fetch(
      ${supabaseUrl}/rest/v1/news?select=id,created_at&is_published=eq.true&order=created_at.desc,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: Bearer ${supabaseKey}
        }
      }
    );

    if (!response.ok) {
      throw new Error("Could not load published news.");
    }

    const news = await response.json();

    const urls = news.map(item => `
      <url>
        <loc>${siteUrl}/article.html?id=${encodeURIComponent(item.id)}</loc>
        <lastmod>${new Date(item.created_at).toISOString()}</lastmod>
      </url>
    `).join("");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <url>
        <loc>${siteUrl}/</loc>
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
    return {
      statusCode: 500,
      body: "Sitemap generation failed."
    };
  }
};
