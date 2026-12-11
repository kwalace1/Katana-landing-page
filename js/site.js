(() => {
  // Vercel Web Analytics (static HTML / "Other" — no npm package)
  window.va =
    window.va ||
    function () {
      (window.vaq = window.vaq || []).push(arguments);
    };
  if (!document.querySelector('script[src="/_vercel/insights/script.js"]')) {
    const insights = document.createElement("script");
    insights.defer = true;
    insights.src = "/_vercel/insights/script.js";
    document.head.appendChild(insights);
  }

  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const dropdown = document.querySelector(".nav-item--dropdown");

  const setTopBarHeight = () => {
    if (!header) return;
    document.documentElement.style.setProperty("--top-bar-height", `${header.offsetHeight}px`);
  };

  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
    setTopBarHeight();
  };

  if (navToggle && header) {
    navToggle.addEventListener("click", () => {
      const open = header.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  if (dropdown) {
    const trigger = dropdown.querySelector(".nav-link");
    trigger?.addEventListener("click", (event) => {
      if (window.matchMedia("(max-width: 860px)").matches) {
        event.preventDefault();
        dropdown.classList.toggle("is-open");
      }
    });
  }

  const page = document.body.dataset.page || "";
  document.querySelectorAll("[data-nav]").forEach((link) => {
    const nav = link.dataset.nav;
    const productPages = ["products", "business", "veyah"];
    const companyPages = ["company", "privacy", "terms"];
    const isActive =
      nav === page ||
      (nav === "products" && productPages.includes(page)) ||
      (nav === "company" && companyPages.includes(page));
    link.classList.toggle("is-active", Boolean(isActive));
    if (isActive) link.setAttribute("aria-current", "page");
  });

  const productSelect = document.getElementById("product");
  if (productSelect) {
    const wanted = new URLSearchParams(window.location.search).get("product");
    if (wanted && [...productSelect.options].some((option) => option.value === wanted)) {
      productSelect.value = wanted;
    }
  }

  const initReveal = () => {
    const els = document.querySelectorAll(".reveal:not(.is-visible)");
    if (!els.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px 40px 0px" }
    );
    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add("is-visible");
      } else {
        obs.observe(el);
      }
    });
  };

  const setStatus = (el, message, type) => {
    if (!el) return;
    el.hidden = !message;
    el.textContent = message || "";
    el.classList.remove("is-success", "is-error");
    if (type) el.classList.add(type === "error" ? "is-error" : "is-success");
  };

  const waitlistForm = document.getElementById("join");
  if (waitlistForm) {
    const emailInput = document.getElementById("waitlist-email");
    const submit = document.getElementById("waitlist-submit");
    const status = document.getElementById("waitlist-status");
    waitlistForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = emailInput?.value.trim() || "";
      if (!email) {
        setStatus(status, "Please enter your email address.", "error");
        emailInput?.focus();
        return;
      }
      if (submit) submit.disabled = true;
      setStatus(status, "Submitting...", null);
      try {
        const product = waitlistForm.dataset.product || "business";
        const website = waitlistForm.querySelector("[name='website']")?.value || "";
        const response = await fetch("/api/waitlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, product, website }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
        setStatus(status, data.message || "You're on the list. We'll be in touch soon.", "success");
        if (emailInput) emailInput.value = "";
      } catch (error) {
        setStatus(status, error.message || "Something went wrong. Please try again.", "error");
      } finally {
        if (submit) submit.disabled = false;
      }
    });
  }

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const status = document.getElementById("contact-status");
    const submit = document.getElementById("contact-submit");
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = new FormData(contactForm);
      const payload = {
        name: String(form.get("name") || "").trim(),
        email: String(form.get("email") || "").trim(),
        company: String(form.get("company") || "").trim(),
        product: String(form.get("product") || "").trim(),
        message: String(form.get("message") || "").trim(),
        waitlist: form.get("waitlist") === "on",
        website: String(form.get("website") || "").trim(),
      };
      if (!payload.name || !payload.email || !payload.message) {
        setStatus(status, "Please fill in your name, email, and message.", "error");
        return;
      }
      if (submit) submit.disabled = true;
      setStatus(status, "Sending...", null);
      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
        setStatus(status, data.message || "Thanks — we'll be in touch shortly.", "success");
        contactForm.reset();
      } catch (error) {
        setStatus(status, error.message || "Something went wrong. Please try again.", "error");
      } finally {
        if (submit) submit.disabled = false;
      }
    });
  }

  const primeVideo = (video) => {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.setAttribute("muted", "");
  };

  const tryPlayVideo = (video) => {
    primeVideo(video);
    const play = video.play();
    if (play && typeof play.catch === "function") play.catch(() => {});
  };

  const playVisibleAutoplayVideos = () => {
    document.querySelectorAll("video[autoplay]").forEach((video) => {
      if (video.closest(".feature-card-media")) return;
      tryPlayVideo(video);
    });
  };

  playVisibleAutoplayVideos();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) playVisibleAutoplayVideos();
  });
  window.addEventListener("pageshow", playVisibleAutoplayVideos);
  document.addEventListener("touchstart", playVisibleAutoplayVideos, { once: true, passive: true });
  if ("IntersectionObserver" in window) {
    const videoObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const video = entry.target;
        if (!(video instanceof HTMLVideoElement)) continue;
        if (video.closest(".feature-card-media")) continue;
        if (entry.isIntersecting) {
          tryPlayVideo(video);
        } else {
          video.pause();
        }
      }
    }, { threshold: 0.2 });
    document.querySelectorAll("video[autoplay]").forEach((video) => videoObserver.observe(video));
  }

  const featureTrack = document.querySelector(".feature-track");
  const featureSlides = featureTrack ? Array.from(featureTrack.querySelectorAll(".feature-card")) : [];
  const featureTabs = Array.from(document.querySelectorAll(".feature-tab"));
  const featurePrev = document.querySelector(".feature-nav-prev");
  const featureNext = document.querySelector(".feature-nav-next");
  const featureProgressBar = document.querySelector(".feature-progress__bar");
  let featureIndex = 0;
  let featureAutoTimerId = null;
  let featureAutoAbort = null;
  const FEATURE_IMAGE_AUTO_MS = 5000;

  const playFeatureVideo = (video) => {
    tryPlayVideo(video);
  };

  const stopFeatureAutoScroll = () => {
    if (featureAutoTimerId !== null) {
      window.clearTimeout(featureAutoTimerId);
      featureAutoTimerId = null;
    }
    if (featureAutoAbort) {
      featureAutoAbort.abort();
      featureAutoAbort = null;
    }
  };

  const getActiveFeatureVideo = () =>
    featureSlides[featureIndex]?.querySelector(".feature-card-media video") ?? null;

  const syncFeatureVideoPlayback = () => {
    featureSlides.forEach((slide, slideIndex) => {
      slide.querySelectorAll(".feature-card-media video").forEach((video) => {
        if (slideIndex === featureIndex) {
          video.currentTime = 0;
          playFeatureVideo(video);
        } else {
          video.pause();
          video.currentTime = 0;
        }
      });
    });
  };

  const advanceFeatureCarousel = () => {
    stopFeatureAutoScroll();
    setActiveFeature(featureIndex + 1);
  };

  const scheduleFeatureAutoScroll = () => {
    stopFeatureAutoScroll();
    if (featureSlides.length <= 1) return;
    const video = getActiveFeatureVideo();
    if (video) {
      if (!(Number.isFinite(video.duration) && video.duration > 0)) {
        video.addEventListener("loadedmetadata", () => scheduleFeatureAutoScroll(), { once: true });
        return;
      }
      featureAutoAbort = new AbortController();
      video.addEventListener("ended", () => advanceFeatureCarousel(), {
        once: true,
        signal: featureAutoAbort.signal,
      });
      featureAutoTimerId = window.setTimeout(advanceFeatureCarousel, video.duration * 1000 + 500);
      return;
    }
    featureAutoTimerId = window.setTimeout(advanceFeatureCarousel, FEATURE_IMAGE_AUTO_MS);
  };

  const setActiveFeature = (index) => {
    if (!featureTrack || featureSlides.length === 0) return;
    featureIndex = ((index % featureSlides.length) + featureSlides.length) % featureSlides.length;
    featureTrack.style.transform = `translateX(-${featureIndex * 100}%)`;
    featureTabs.forEach((tab, tabIndex) => {
      const isActive = tabIndex === featureIndex;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
    });
    if (featureProgressBar) {
      featureProgressBar.style.width = `${((featureIndex + 1) / featureSlides.length) * 100}%`;
    }
    syncFeatureVideoPlayback();
    scheduleFeatureAutoScroll();
  };

  featureTabs.forEach((tab, index) => tab.addEventListener("click", () => setActiveFeature(index)));
  featurePrev?.addEventListener("click", () => setActiveFeature(featureIndex - 1));
  featureNext?.addEventListener("click", () => setActiveFeature(featureIndex + 1));
  if (featureTrack && featureSlides.length > 0) setActiveFeature(0);

  const enterVideoFullscreen = (video) => {
    if (typeof video.requestFullscreen === "function") {
      return video.requestFullscreen();
    }
    if (typeof video.webkitRequestFullscreen === "function") {
      return video.webkitRequestFullscreen();
    }
    if (typeof video.webkitEnterFullscreen === "function") {
      video.webkitEnterFullscreen();
    }
    return undefined;
  };

  document.querySelectorAll("[data-video-fullscreen]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const video = document.getElementById(trigger.dataset.videoFullscreen);
      if (!video) return;
      tryPlayVideo(video);
      const play = video.play();
      const goFullscreen = () => {
        const fullscreen = enterVideoFullscreen(video);
        if (fullscreen && typeof fullscreen.catch === "function") {
          fullscreen.catch(() => {});
        }
      };
      if (play && typeof play.then === "function") {
        play.then(goFullscreen).catch(goFullscreen);
        return;
      }
      goFullscreen();
    });
  });

  const bindScrollProgress = (el, onProgress) => {
    if (!el) return;
    let ticking = false;
    const update = () => {
      const total = el.offsetHeight - window.innerHeight;
      const passed = Math.min(Math.max(-el.getBoundingClientRect().top, 0), Math.max(total, 0));
      onProgress(total > 0 ? passed / total : 0);
      ticking = false;
    };
    const request = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", update);
  };

  const motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wide = window.matchMedia("(min-width: 860px)");
  const story = document.querySelector("[data-blade-story]");

  if (story && motionOk) {
    const operate = document.querySelector("#operate");
    bindScrollProgress(story, (p) => {
      if (!wide.matches) return;
      story.style.setProperty("--p", p.toFixed(4));
      story.classList.toggle("is-open", p > 0.38);
      const view = window.innerHeight || 1;
      const operateTop = operate ? operate.getBoundingClientRect().top : view;
      const cover = Math.min(Math.max((view * 0.9 - operateTop) / (view * 0.5), 0), 1);
      const settle = Math.min(Math.max((p - 0.18) / 0.5, 0), 1);
      const presence = (1 - settle * 0.46) * (1 - cover);
      story.style.setProperty("--logo", presence.toFixed(4));
    });
  } else if (story) {
    story.classList.add("is-open");
    story.style.setProperty("--logo", "1");
    story.style.setProperty("--p", "0");
  }

  const tale = document.querySelector("[data-tale]");
  if (tale) {
    const beats = Array.from(tale.querySelectorAll(".tale__beat"));
    const steps = Array.from(tale.querySelectorAll("[data-tale-step]"));
    const setTale = (p) => {
      tale.style.setProperty("--tale", p.toFixed(4));
      const index = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
      beats.forEach((beat, i) => {
        const on = i === index;
        beat.classList.toggle("is-on", on);
        if (on) beat.removeAttribute("aria-hidden");
        else beat.setAttribute("aria-hidden", "true");
      });
      steps.forEach((step, i) => {
        step.classList.toggle("is-on", i === index);
        if (i === index) step.setAttribute("aria-current", "step");
        else step.removeAttribute("aria-current");
      });
    };
    if (motionOk && wide.matches) {
      bindScrollProgress(tale, setTale);
      steps.forEach((step) => {
        step.addEventListener("click", () => {
          const index = Number(step.dataset.taleStep);
          const total = tale.offsetHeight - window.innerHeight;
          const marks = [0.08, 0.5, 0.9];
          const top = tale.getBoundingClientRect().top + window.scrollY + total * marks[index];
          window.scrollTo({ top, behavior: "smooth" });
        });
      });
    } else {
      setTale(0);
      beats.forEach((beat) => beat.classList.add("is-on"));
    }
  }

  const studioRoot = document.querySelector("[data-studio]");
  if (studioRoot) {
    const studioCatalog = {
      business: {
        kicker: "Katana Business",
        href: "/products/business",
        link: "Open Katana Business →",
        scenes: [
          {
            id: "hub",
            label: "Hub",
            title: "The company’s command center",
            body: "Leadership lands here: projects, people, and the numbers that matter. One shared core, then the modules you turn on.",
            src: "/hub-demo.mp4",
            poster: "/katana-hub-screenshot.png",
          },
          {
            id: "projects",
            label: "Projects",
            title: "Kanban-first work",
            body: "Boards, owners, dates, and status you can move — on the same data as people, inventory, and customers.",
            src: "/pm-demo.mp4",
            poster: "/katana-pm-screenshot.png",
          },
          {
            id: "inventory",
            label: "Inventory",
            title: "Items, stock, movement",
            body: "Stock stays with the work. When a project moves, inventory is not left behind in another login.",
            src: "/inv-demo.mp4",
            poster: "/katana-inventory-screenshot.png",
          },
          {
            id: "customers",
            label: "Customers",
            title: "Accounts and success",
            body: "The relationship work that usually lives in a CRM, connected to the jobs and people doing it.",
            src: "/crm-demo.mp4",
            poster: "/katana-customers-screenshot.png",
          },
          {
            id: "workforce",
            label: "Workforce",
            title: "Jobs in the field",
            body: "Technicians, schedules, and timesheets. A field job is not a separate universe from the people doing it.",
            src: "/wfm-demo.mp4",
            poster: "/katana-workforce-screenshot.png",
          },
          {
            id: "hr",
            label: "HR",
            title: "Hire, manage, what needs me",
            body: "A home for the people side of the company. When someone is hired, the rest of the system can see it.",
            src: "/hr-demo.mp4",
            poster: "/katana-hr-screenshot.png",
          },
        ],
      },
      switch: {
        kicker: "Katana Switch",
        href: "/products/veyah",
        link: "Open Katana Switch →",
        scenes: [
          {
            id: "bring",
            label: "Bring",
            title: "Start from what you already have",
            body: "A spreadsheet or a connected system. Switch does not ask you to re-key the company into a blank database.",
            src: "/veyah-landing-demo.mp4",
            poster: "/veyah-landing-poster.png",
          },
          {
            id: "translate",
            label: "Translate",
            title: "Say where it should go",
            body: "Point it at the destination. You can see the translation before a single record is sent.",
            src: "/veyah-landing-demo.mp4",
            poster: "/veyah-landing-poster.png",
          },
          {
            id: "certify",
            label: "Certify",
            title: "Send only after you approve",
            body: "Nothing moves until the result is certified. Proof first, then the payload.",
            src: "/veyah-landing-demo.mp4",
            poster: "/veyah-landing-poster.png",
          },
        ],
      },
    };

    const chipList = studioRoot.querySelector("[data-studio-chips]");
    const video = studioRoot.querySelector("[data-studio-video]");
    const kicker = studioRoot.querySelector("[data-studio-kicker]");
    const title = studioRoot.querySelector("[data-studio-title]");
    const body = studioRoot.querySelector("[data-studio-body]");
    const link = studioRoot.querySelector("[data-studio-link]");
    const productButtons = Array.from(studioRoot.querySelectorAll("[data-studio-product]"));
    let studioProduct = "business";
    let studioScene = "hub";

    const renderChips = () => {
      const scenes = studioCatalog[studioProduct].scenes;
      chipList.replaceChildren(
        ...scenes.map((scene) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "studio__chip";
          button.setAttribute("role", "tab");
          button.dataset.studioScene = scene.id;
          button.textContent = scene.label;
          button.addEventListener("click", () => showStudio(studioProduct, scene.id));
          return button;
        })
      );
    };

    const showStudio = (product, sceneId) => {
      if (!studioCatalog[product]) return;
      const productChanged = product !== studioProduct || chipList.childElementCount === 0;
      studioProduct = product;
      const scenes = studioCatalog[product].scenes;
      const scene = scenes.find((item) => item.id === sceneId) || scenes[0];
      studioScene = scene.id;
      if (productChanged) renderChips();
      productButtons.forEach((button) => {
        const on = button.dataset.studioProduct === product;
        button.classList.toggle("is-active", on);
        button.setAttribute("aria-selected", on ? "true" : "false");
      });
      chipList.querySelectorAll(".studio__chip").forEach((chip) => {
        const on = chip.dataset.studioScene === scene.id;
        chip.classList.toggle("is-active", on);
        chip.setAttribute("aria-selected", on ? "true" : "false");
      });
      kicker.textContent = studioCatalog[product].kicker;
      title.textContent = scene.title;
      body.textContent = scene.body;
      link.href = studioCatalog[product].href;
      link.textContent = studioCatalog[product].link;
      const nextSrc = new URL(scene.src, window.location.origin).pathname;
      const currentSrc = video.getAttribute("src") || "";
      if (currentSrc !== scene.src && !currentSrc.endsWith(nextSrc)) {
        studioRoot.classList.add("is-swap");
        video.poster = scene.poster;
        video.src = scene.src;
        video.setAttribute("aria-label", `${scene.title} preview`);
        const play = video.play();
        if (play && typeof play.catch === "function") play.catch(() => {});
        window.setTimeout(() => studioRoot.classList.remove("is-swap"), 180);
      }
    };

    productButtons.forEach((button) => {
      button.addEventListener("click", () => showStudio(button.dataset.studioProduct));
    });
    document.querySelectorAll("[data-studio-go]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const [product, scene] = trigger.dataset.studioGo.split(":");
        showStudio(product, scene);
      });
    });
    studioRoot.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      const scenes = studioCatalog[studioProduct].scenes;
      const index = scenes.findIndex((scene) => scene.id === studioScene);
      const next = event.key === "ArrowRight" ? index + 1 : index - 1;
      if (next < 0 || next >= scenes.length) return;
      event.preventDefault();
      showStudio(studioProduct, scenes[next].id);
      chipList.querySelector(`[data-studio-scene="${scenes[next].id}"]`)?.focus();
    });
    showStudio("business", "hub");
  }

  const chapters = Array.from(document.querySelectorAll(".chapter-nav a"));
  if (chapters.length) {
    const targets = chapters.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
    const markChapters = () => {
      const line = window.scrollY + window.innerHeight * 0.38;
      let active = 0;
      targets.forEach((el, index) => {
        if (el.getBoundingClientRect().top + window.scrollY <= line) active = index;
      });
      chapters.forEach((link, index) => link.classList.toggle("is-active", index === active));
    };
    markChapters();
    window.addEventListener("scroll", markChapters, { passive: true });
  }

  const approachCards = Array.from(document.querySelectorAll("[data-approach-card]"));
  if (approachCards.length && "IntersectionObserver" in window) {
    const approachObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-hot", entry.isIntersecting && entry.intersectionRatio >= 0.55);
        });
      },
      { threshold: [0.55, 0.8] }
    );
    approachCards.forEach((card) => approachObserver.observe(card));
  }

  initReveal();
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });
  window.addEventListener("resize", syncHeader);
})();
