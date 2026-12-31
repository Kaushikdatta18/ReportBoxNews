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

  const articleURL = (id) =>
    /article.html?id=${encodeURIComponent(id)};

  function renderNewsCard(news, featured = false) {
    const title = escapeHTML(news.title);
    const excerpt = escapeHTML(news.excerpt || "");
    const image = escapeHTML(news.image_url || "");
    const id = encodeURIComponent(news.id);

    return `
      <article class="${featured ? "featured-card" : "news-card"}">
        <a href="${articleURL(id)}">
          ${image ? <img src="${image}" alt="${title}" loading="lazy"> : ""}
          <h${featured ? "2" : "3"}>${title}</h${featured ? "2" : "3"}>
        </a>
        ${excerpt ? <p>${excerpt}</p> : ""}
        <p class="news-date">${formatDate(news.created_at)}</p>
      </article>
    `;
  }

  async function loadCategories() {
    const { data, error } = await supabaseClient
      .from("categories")
      .select("*")
      .order("name");

    if (error) {
      console.error("Category error:", error);
      return;
    }

    const nav = $("navCategories");
    const sidebar = $("sidebarCategories");

    const links = (data || []).map((category) => {
      const name = escapeHTML(category.name);
      const id = encodeURIComponent(category.id);

      return `
        <a href="/?category=${id}">${name}</a>
      `;
    });

    if (nav) {
      nav.innerHTML = <a href="/">প্রচ্ছদ</a>${links.join("")};
    }

    if (sidebar) {
      sidebar.innerHTML = links.join("");
    }
  }

  async function loadBreakingNews() {
    const ticker = $("breakingTicker");
    if (!ticker) return;

    const { data, error } = await supabaseClient
      .from("news")
      .select("id,title")
      .eq("is_published", true)
      .eq("is_breaking", true)
      .order("created_at", { ascending: false })
      .limit(5);

    if (error) {
      console.error("Breaking news error:", error);
      return;
    }

    ticker.innerHTML = (data || []).length
      ? data.map((news) => `
          <a href="${articleURL(news.id)}">
            ${escapeHTML(news.title)}
          </a>
        `).join(" | ")
      : "সর্বশেষ সংবাদ পেতে Report Box-এর সঙ্গে থাকুন।";
  }

  async function loadNews(search = "") {
    const featuredContainer = $("featuredNews");
    const grid = $("newsGrid");

    let query = supabaseClient
      .from("news")
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (search.trim()) {
      query = query.ilike("title", %${search.trim()}%);
    }

    const category = new URLSearchParams(location.search).get("category");

    if (category) {
      query = query.eq("category_id", category);
    }

    const { data, error } = await query.limit(40);

    if (error) {
      console.error("News loading error:", error);
      if (grid) grid.innerHTML = "<p>সংবাদ লোড করা যায়নি।</p>";
      return;
    }

    const news = data || [];

    if (!search && !category && featuredContainer) {
      const featured = news.filter((item) => item.is_featured);

      const selected = featured.length ? featured : news.slice(0, 1);

      featuredContainer.innerHTML = selected.length
        ? selected.slice(0, 3).map((item) =>
            renderNewsCard(item, true)
          ).join("")
        : "<p>এখনো কোনো প্রধান সংবাদ নেই।</p>";
    } else if (featuredContainer) {
      featuredContainer.innerHTML = "";
    }

    const latest = !search && !category
      ? news.filter((item) => !item.is_featured)
      : news;

    if (grid) {
      grid.innerHTML = latest.length
        ? latest.map((item) => renderNewsCard(item)).join("")
        : "<p>কোনো সংবাদ পাওয়া যায়নি।</p>";
    }

    const empty = $("emptyMessage");
    if (empty) empty.hidden = latest.length > 0;
  }

  function setupSearch() {
    const form = $("searchForm");
    const input = $("searchInput");

    if (!form || !input) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      loadNews(input.value);
    });
  }

  function setupDate() {
    const today = $("today");
    const year = $("year");

    if (today) {
      today.textContent = new Date().toLocaleDateString("bn-BD");
    }

    if (year) {
      year.textContent = new Date().getFullYear();
    }
  }

  async function init() {
    setupDate();
    setupSearch();

    await loadCategories();
    await loadBreakingNews();
    await loadNews();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
