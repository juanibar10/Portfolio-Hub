/*
  PortfolioHub JS bridge (Unity WebGL host page)

  Contract:
    Unity -> JS:
      window.PortfolioHub.OpenProject(slug)
      window.PortfolioHub.CloseProject()

    JS -> Unity (optional callbacks):
      SendMessage("JSBridge", "OnProjectOpened", slug)
      SendMessage("JSBridge", "OnProjectClosed")

  Notes:
    - Overlay is windowed by default.
    - User can request fullscreen via HTML button.
    - Uses iframe src: /projects/<slug>/
*/

(function () {
  "use strict";

  let overlay;
  let panel;
  let iframe;
  let title;
  let btnClose;
  let btnFullscreen;
  let loading;

  function unitySend(methodName, param) {
    // Unity sets window.unityHubInstance after createUnityInstance resolves.
    const inst = window.unityHubInstance;
    if (!inst || typeof inst.SendMessage !== "function") return;
    try {
      if (typeof param === "undefined") inst.SendMessage("JSBridge", methodName);
      else inst.SendMessage("JSBridge", methodName, String(param));
    } catch (e) {
      // Non-fatal: ignore if Unity instance is not ready.
    }
  }

  function setLoading(isLoading) {
    if (!loading) return;
    if (isLoading) loading.classList.add("ph-loading");
    else loading.classList.remove("ph-loading");
  }

  function normalizeSlug(slug) {
    if (typeof slug !== "string") return "";
    const s = slug.trim();
    // Minimal guard: allow URL-safe slugs only.
    if (!/^[a-z0-9-_/]+$/i.test(s)) return "";
    return s.replace(/^\/+/, "");
  }

  function projectUrl(slug) {
    // Ensure trailing slash so relative asset URLs inside the project build resolve correctly.
    return "/projects/" + slug.replace(/\/+$/, "") + "/";
  }

  function openOverlay() {
    if (!overlay) return;
    overlay.classList.add("ph-open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeOverlayUI() {
    if (!overlay) return;
    overlay.classList.remove("ph-open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  async function requestFullscreen(el) {
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      }
    } catch (e) {
      // Some browsers may block without user gesture.
    }
  }

  async function exitFullscreenIfNeeded() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
    } catch (e) {
      // ignore
    }
  }

  function openProject(slug) {
    const normalized = normalizeSlug(slug);
    if (!normalized) {
      console.warn("PortfolioHub.OpenProject: invalid slug", slug);
      return;
    }

    if (!overlay || !iframe) {
      console.warn("PortfolioHub.OpenProject: overlay DOM not ready");
      return;
    }

    openOverlay();
    setLoading(true);

    const url = projectUrl(normalized);
    iframe.onload = () => {
      setLoading(false);
      unitySend("OnProjectOpened", normalized);
    };

    iframe.src = url;
    if (title) title.textContent = normalized;
  }

  function closeProject() {
    // Always exit fullscreen first so the Close button remains usable.
    exitFullscreenIfNeeded();

    // Clear iframe to free memory and stop audio.
    if (iframe) {
      try {
        iframe.src = "about:blank";
      } catch (e) {
        // ignore
      }
    }

    setLoading(false);
    closeOverlayUI();
    unitySend("OnProjectClosed");
  }

  function initDomBindings() {
    overlay = document.getElementById("ph-overlay");
    panel = document.getElementById("ph-panel");
    iframe = document.getElementById("ph-iframe");
    title = document.getElementById("ph-title");
    btnClose = document.getElementById("ph-btn-close");
    btnFullscreen = document.getElementById("ph-btn-fullscreen");
    loading = document.getElementById("ph-iframe-loading");

    if (!overlay || !panel || !iframe) {
      console.warn("PortfolioHub: overlay DOM elements not found. Is the template correct?");
      return;
    }

    // Close if user clicks outside the panel
    overlay.addEventListener("mousedown", (ev) => {
      if (ev.target === overlay) closeProject();
    });

    if (btnClose) btnClose.addEventListener("click", () => closeProject());
    if (btnFullscreen) btnFullscreen.addEventListener("click", () => requestFullscreen(panel));

    // ESC closes overlay (and also exits fullscreen).
    document.addEventListener("keydown", (ev) => {
      if (!overlay.classList.contains("ph-open")) return;
      if (ev.key === "Escape") {
        ev.preventDefault();
        closeProject();
      }
    });
  }

  // Public API exposed for Unity C# calls.
  window.PortfolioHub = {
    OpenProject: openProject,
    CloseProject: closeProject,
  };

  // Back-compat names if you prefer these exact symbols from C#.
  // Unity C# can DllImport("__Internal") these:
  window.Hub_OpenProject = function (slug) { window.PortfolioHub.OpenProject(slug); };
  window.Hub_CloseProject = function () { window.PortfolioHub.CloseProject(); };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDomBindings);
  } else {
    initDomBindings();
  }
})();
