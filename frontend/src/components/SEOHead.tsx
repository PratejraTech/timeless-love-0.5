import { useEffect } from 'react';

interface SEOHeadProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
}

export function SEOHead({
  title = "❤️ Timeless Love - Preserve Precious Memories for Your Children",
  description = "A family-centered memory preservation platform designed to help parents securely record, upload, and share cherished messages, photos, videos, and written notes for their children.",
  image = "/social-preview.png",
  url = "https://timelesslove.app",
  type = "website"
}: SEOHeadProps) {
  useEffect(() => {
    // Update document title
    document.title = title;

    // Helper function to update or create meta tags
    const updateMetaTag = (property: string, content: string, isName = false) => {
      const attribute = isName ? 'name' : 'property';
      let element = document.querySelector(`meta[${attribute}="${property}"]`);
      
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, property);
        document.head.appendChild(element);
      }
      
      element.setAttribute('content', content);
    };

    // Standard Meta Tags
    updateMetaTag('description', description, true);
    updateMetaTag('keywords', 'family memories, memory preservation, children, parents, photos, videos, messages, scheduled delivery, family legacy, memory vault, digital time capsule', true);
    updateMetaTag('author', 'Timeless Love', true);

    // Open Graph Tags (Facebook, LinkedIn, etc.)
    updateMetaTag('og:title', title);
    updateMetaTag('og:description', description);
    updateMetaTag('og:image', image);
    updateMetaTag('og:url', url);
    updateMetaTag('og:type', type);
    updateMetaTag('og:site_name', 'Timeless Love');
    updateMetaTag('og:locale', 'en_US');

    // Twitter Card Tags
    updateMetaTag('twitter:card', 'summary_large_image', true);
    updateMetaTag('twitter:title', title, true);
    updateMetaTag('twitter:description', description, true);
    updateMetaTag('twitter:image', image, true);
    updateMetaTag('twitter:site', '@TimelessLoveApp', true);
    updateMetaTag('twitter:creator', '@TimelessLoveApp', true);

    // Additional SEO Tags
    updateMetaTag('viewport', 'width=device-width, initial-scale=1.0', true);
    updateMetaTag('theme-color', '#5b8fa3', true);
    updateMetaTag('apple-mobile-web-app-capable', 'yes', true);
    updateMetaTag('apple-mobile-web-app-status-bar-style', 'default', true);
    updateMetaTag('apple-mobile-web-app-title', 'Timeless Love', true);

    // Favicon updates
    updateFavicon();
  }, [title, description, image, url, type]);

  const updateFavicon = () => {
    // Update or create favicon link
    let faviconLink = document.querySelector("link[rel='icon']") as HTMLLinkElement;
    
    if (!faviconLink) {
      faviconLink = document.createElement('link');
      faviconLink.rel = 'icon';
      document.head.appendChild(faviconLink);
    }
    
    // Create a favicon with heart emoji
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      // Draw heart emoji
      ctx.font = '28px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('❤️', 16, 16);
      
      // Set as favicon
      faviconLink.href = canvas.toDataURL('image/png');
    }

    // Add apple touch icon
    let appleTouchIcon = document.querySelector("link[rel='apple-touch-icon']") as HTMLLinkElement;
    
    if (!appleTouchIcon) {
      appleTouchIcon = document.createElement('link');
      appleTouchIcon.rel = 'apple-touch-icon';
      document.head.appendChild(appleTouchIcon);
    }
    
    // Create apple touch icon with heart
    const appleCanvas = document.createElement('canvas');
    appleCanvas.width = 180;
    appleCanvas.height = 180;
    const appleCtx = appleCanvas.getContext('2d');
    
    if (appleCtx) {
      // Background color
      appleCtx.fillStyle = '#5b8fa3';
      appleCtx.fillRect(0, 0, 180, 180);
      
      // Draw heart emoji
      appleCtx.font = '120px Arial';
      appleCtx.textAlign = 'center';
      appleCtx.textBaseline = 'middle';
      appleCtx.fillText('❤️', 90, 90);
      
      appleTouchIcon.href = appleCanvas.toDataURL('image/png');
    }
  };

  return null; // This component doesn't render anything
}

// Export preset configurations for different pages
export const seoPresets = {
  landing: {
    title: "❤️ Timeless Love - Preserve Precious Memories for Your Children",
    description: "A family-centered memory preservation platform designed to help parents securely record, upload, and share cherished messages, photos, videos, and written notes for their children.",
  },
  comingSoon: {
    title: "❤️ Coming Soon - Timeless Love",
    description: "Join our waitlist! A family-centered memory preservation platform designed to help parents securely record, upload, and share cherished messages, photos, videos, and written notes for their children.",
  },
  about: {
    title: "❤️ About Us - Timeless Love",
    description: "Learn about Timeless Love - a family-centered memory preservation platform where parents can securely preserve and share cherished moments with their children.",
  },
  pricing: {
    title: "❤️ Pricing - Timeless Love",
    description: "Choose the perfect plan for your family. Preserve precious memories with our secure, feature-rich platform starting with a 30-day free trial.",
  },
  parentDashboard: {
    title: "❤️ Parent Dashboard - Timeless Love",
    description: "Manage your children's memories and create lasting family connections.",
  },
  childDashboard: {
    title: "❤️ My Memories - Timeless Love",
    description: "Discover precious memories from your parents.",
  },
};
