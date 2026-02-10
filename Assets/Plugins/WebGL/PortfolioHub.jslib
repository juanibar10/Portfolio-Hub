mergeInto(LibraryManager.library, {
  Hub_OpenProject: function (slugPtr) {
    try {
      var slug = UTF8ToString(slugPtr);
      console.log('[PortfolioHub.jslib] Hub_OpenProject:', slug);
      if (window.PortfolioHub && typeof window.PortfolioHub.OpenProject === 'function') {
        window.PortfolioHub.OpenProject(slug);
      } else if (typeof window.Hub_OpenProject === 'function') {
        // Fallback if the host page defines the global symbol.
        window.Hub_OpenProject(slug);
      } else {
        console.warn('[PortfolioHub.jslib] Host bridge missing: window.PortfolioHub.OpenProject not found');
      }
    } catch (e) {
      console.error('Hub_OpenProject error', e);
    }
  },

  Hub_CloseProject: function () {
    try {
      console.log('[PortfolioHub.jslib] Hub_CloseProject');
      if (window.PortfolioHub && typeof window.PortfolioHub.CloseProject === 'function') {
        window.PortfolioHub.CloseProject();
      } else if (typeof window.Hub_CloseProject === 'function') {
        // Fallback if the host page defines the global symbol.
        window.Hub_CloseProject();
      } else {
        console.warn('[PortfolioHub.jslib] Host bridge missing: window.PortfolioHub.CloseProject not found');
      }
    } catch (e) {
      console.error('Hub_CloseProject error', e);
    }
  }
});
