import { type NextRequest, NextResponse } from "next/server"

// GET /api/embed - Get embeddable widget JavaScript
export async function GET(request: NextRequest) {
  const widgetScript = `
(function() {
  // Universal CMS Widget
  const CMS_API_BASE = '${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api';
  
  function loadContent(element, slug) {
    const contentUrl = CMS_API_BASE + '/widget?slug=' + encodeURIComponent(slug);
    
    fetch(contentUrl)
      .then(response => {
        if (!response.ok) {
          throw new Error('Content not found');
        }
        return response.text();
      })
      .then(html => {
        element.innerHTML = html;
        element.style.opacity = '1';
      })
      .catch(error => {
        console.error('CMS Widget Error:', error);
        element.innerHTML = '<p style="color: #666; font-style: italic;">Content unavailable</p>';
        element.style.opacity = '1';
      });
  }
  
  function initializeWidgets() {
    const widgets = document.querySelectorAll('[data-cms-content]');
    
    widgets.forEach(widget => {
      const slug = widget.getAttribute('data-cms-content');
      if (slug) {
        widget.style.opacity = '0.5';
        widget.style.transition = 'opacity 0.3s ease';
        loadContent(widget, slug);
      }
    });
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeWidgets);
  } else {
    initializeWidgets();
  }
  
  // Re-initialize when new elements are added (for SPAs)
  window.CMS = {
    refresh: initializeWidgets,
    loadContent: loadContent
  };
})();
`

  return new NextResponse(widgetScript, {
    headers: {
      "Content-Type": "application/javascript",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "public, max-age=3600", // Cache for 1 hour
    },
  })
}
