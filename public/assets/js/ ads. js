(() => {
  "use strict";

  /*
   * REPORT BOX AD CONFIGURATION
   *
   * এখানে নিজের AdSense ও Monetag তথ্য বসাবে।
   * আপাতত বিজ্ঞাপনগুলো বন্ধ থাকবে।
   */

  const AD_CONFIG = {
    adsense: {
      enabled: false,
      publisherId: "ca-pub-XXXXXXXXXXXXXXXX"
    },

    monetag: {
      enabled: false,
      scriptUrl: ""
    },

    placements: {
      header_banner: {
        enabled: false,
        provider: "adsense",
        slotId: "",
        format: "horizontal"
      },

      below_ticker: {
        enabled: false,
        provider: "adsense",
        slotId: "",
        format: "horizontal"
      },

      sidebar_rectangle: {
        enabled: false,
        provider: "adsense",
        slotId: "",
        format: "rectangle"
      },

      in_article: {
        enabled: false,
        provider: "adsense",
        slotId: "",
        format: "fluid"
      },

      article_end: {
        enabled: false,
        provider: "adsense",
        slotId: "",
        format: "horizontal"
      },

      between_news: {
        enabled: false,
        provider: "adsense",
        slotId: "",
        format: "fluid"
      },

      footer: {
        enabled: false,
        provider: "adsense",
        slotId: "",
        format: "horizontal"
      },

      mobile_sticky: {
        enabled: false,
        provider: "adsense",
        slotId: "",
        format: "auto"
      }
    }
  };

  function loadAdSense() {
    if (!AD_CONFIG.adsense.enabled) return;

    const publisherId = AD_CONFIG.adsense.publisherId;

    if (!publisherId.startsWith("ca-pub-")) {
      console.error("Invalid AdSense publisher ID");
      return;
    }

    if (document.querySelector("[data-adsense-script]")) return;

    const script = document.createElement("script");

    script.async = true;
    script.src =
      https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId};

    script.crossOrigin = "anonymous";
    script.dataset.adsenseScript = "true";

    document.head.appendChild(script);
  }

  function renderAdSense(container, config) {
    if (!AD_CONFIG.adsense.enabled || !config.slotId) return;

    const publisherId = AD_CONFIG.adsense.publisherId;

    const ad = document.createElement("ins");

    ad.className = "adsbygoogle";
    ad.style.display = "block";
    ad.style.minHeight = "90px";

    ad.dataset.adClient = publisherId;
    ad.dataset.adSlot = config.slotId;
    ad.dataset.adFormat = config.format;
    ad.dataset.fullWidthResponsive = "true";

    container.appendChild(ad);

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.error("AdSense error:", error);
    }
  }

  function renderMonetag(container) {
    if (!AD_CONFIG.monetag.enabled || !AD_CONFIG.monetag.scriptUrl) {
      return;
    }

    const script = document.createElement("script");

    script.async = true;
    script.src = AD_CONFIG.monetag.scriptUrl;

    container.appendChild(script);
  }

  function initializeAds() {
    loadAdSense();

    document.querySelectorAll(".ad-slot[data-placement]").forEach((container) => {
      const placement = container.dataset.placement;
      const config = AD_CONFIG.placements[placement];

      if (!config || !config.enabled) {
        container.hidden = true;
        return;
      }

      if (config.provider === "adsense") {
        renderAdSense(container, config);
      } else if (config.provider === "monetag") {
        renderMonetag(container);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", initializeAds);

})();
