(() => {
  "use strict";

  const supabaseClient = window.supabase.createClient(
    window.SUPABASE_URL,
    window.SUPABASE_ANON_KEY
  );

  const $ = (id) => document.getElementById(id);

  const escapeHTML = (value = "") =>
    String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("bn-BD");
  };

  async function loadArticle() {
    const id = new URLSearchParams(location.search).get("id");
    const container = $("articleContent");

    if (!id) {
      container.innerHTML = "<h2>সংবাদটি পাওয়া যায়নি।</h2>";
      return;
    }

    const { data: news, error } = await supabaseClient
      .from("news")
      .select("*")
      .eq("id", id)
      .eq("is_published", true)
      .single();

    if (error || !news) {
      container.innerHTML = "<h2>সংবাদটি পাওয়া যায়নি।</h2>";
      return;
    }

    const title = escapeHTML(news.title);
    const image = escapeHTML(news.image_url || "");
    const author = escapeHTML(news.author || "Report Box");
    const excerpt = escapeHTML(news.excerpt || "");

    document.title = ${news.title} | Report Box;

    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.content = news.excerpt || news.title;
    }

    container.innerHTML = `
      <div class="article-category">
        ${escapeHTML(news.category_name || "সংবাদ")}
      </div>

      <h1>${title}</h1>

      <div class="article-meta">
        <span>লেখক: ${author}</span>
        <span>প্রকাশ: ${formatDate(news.created_at)}</span>
      </div>

      ${image ? `
        <img
          src="${image}"
          alt="${title}"
          class="article-cover"
        >
      ` : ""}

      ${excerpt ? <p class="article-excerpt">${excerpt}</p> : ""}

      <div class="article-body">
        ${escapeHTML(news.content || "").replace(/\n/g, "<br>")}
      </div>
    `;

    await loadButtons(news.id);
    await loadRelatedNews(news.category_id, news.id);

    const shareButton = $("shareButton");

    if (shareButton) {
      shareButton.addEventListener("click", async () => {
        const shareData = {
          title: news.title,
          text: news.excerpt || news.title,
          url: location.href
        };

        if (navigator.share) {
          try {
            await navigator.share(shareData);
          } catch (error) {
            if (error.name !== "AbortError") {
              console.error(error);
            }
          }
        } else {
          await navigator.clipboard.writeText(location.href);
          shareButton.textContent = "লিংক কপি হয়েছে";
        }
      });
    }
  }

  async function loadButtons(newsId) {
    const container = $("articleButtons");
    if (!container) return;

    const { data, error } = await supabaseClient
      .from("news_buttons")
      .select("*")
      .eq("news_id", newsId)
      .eq("is_active", true)
      .order("position");

    if (error) {
      console.error("Button loading error:", error);
      return;
    }

    container.innerHTML = (data || []).map((button) => {
      const text = escapeHTML(button.button_text);
      const url = escapeHTML(button.button_url);
      const color = /^#[0-9a-f]{6}$/i.test(button.button_color || "")
        ? button.button_color
        : "#183b5b";

      return `
        <a
          href="${url}"
          target="${button.open_new_tab ? "_blank" : "_self"}"
          rel="${button.open_new_tab ? "noopener noreferrer" : ""}"
          style="background:${color}"
        >
          ${text}
        </a>
      `;
    }).join("");
  }

  async function loadRelatedNews(categoryId, currentId) {
    const container = $("relatedNews");
    if (!container) return;

    if (!categoryId) {
      container.innerHTML = "<p>আর কোনো সংবাদ নেই।</p>";
      return;
    }

    const { data, error } = await supabaseClient
      .from("news")
      .select("id,title,image_url")
      .eq("category_id", categoryId)
      .eq("is_published", true)
      .neq("id", currentId)
      .order("created_at", { ascending: false })
      .limit(5);

    if (error) {
      console.error(error);
      return;
    }

    container.innerHTML = (data || []).map((item) => `
      <div class="related-news-item">
        <a href="/article.html?id=${encodeURIComponent(item.id)}">
          ${escapeHTML(item.title)}
        </a>
      </div>
    `).join("");
  }

  document.addEventListener("DOMContentLoaded", () => {
    const year = $("year");
    if (year) year.textContent = new Date().getFullYear();

    loadArticle();
  });
})();
