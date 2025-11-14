/**
 * Social Preview Image Generator
 * 
 * This component generates Open Graph images for social media sharing.
 * It creates a 1200x630px image with the Timeless Love branding and heart.
 * 
 * Usage: Include this component on any page to generate social preview images
 */

import { useEffect } from 'react';

export function SocialPreviewGenerator() {
  useEffect(() => {
    generateSocialPreviewImage();
  }, []);

  const generateSocialPreviewImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    // Background gradient (cream to white)
    const gradient = ctx.createLinearGradient(0, 0, 1200, 630);
    gradient.addColorStop(0, '#f8f5f1');
    gradient.addColorStop(1, '#ffffff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1200, 630);

    // Draw decorative circle (top right)
    ctx.fillStyle = '#5b8fa3';
    ctx.globalAlpha = 0.1;
    ctx.beginPath();
    ctx.arc(1000, 150, 300, 0, 2 * Math.PI);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Draw decorative circle (bottom left)
    ctx.fillStyle = '#ff9f7f';
    ctx.globalAlpha = 0.1;
    ctx.beginPath();
    ctx.arc(200, 500, 250, 0, 2 * Math.PI);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Draw heart icon in circle
    const heartCenterX = 600;
    const heartCenterY = 200;
    
    // Circle background for heart
    ctx.fillStyle = '#5b8fa3';
    ctx.beginPath();
    ctx.arc(heartCenterX, heartCenterY, 80, 0, 2 * Math.PI);
    ctx.fill();

    // Heart emoji
    ctx.font = 'bold 120px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('❤️', heartCenterX, heartCenterY);

    // Brand name
    ctx.fillStyle = '#2c2c2c';
    ctx.font = 'bold 72px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Timeless Love', 600, 340);

    // Tagline/Description
    ctx.fillStyle = '#6b7280';
    ctx.font = '32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    
    // Wrap text for description
    const description = 'A family-centered memory preservation platform';
    const description2 = 'designed to help parents securely record, upload, and share';
    const description3 = 'cherished messages, photos, videos, and written notes for their children.';
    
    ctx.fillText(description, 600, 420);
    ctx.fillText(description2, 600, 465);
    ctx.fillText(description3, 600, 510);

    // Bottom accent line
    ctx.strokeStyle = '#ff9f7f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(350, 560);
    ctx.lineTo(850, 560);
    ctx.stroke();

    // Convert canvas to blob and create downloadable image
    canvas.toBlob((blob) => {
      if (blob) {
        // Store the image URL for use in meta tags
        const url = URL.createObjectURL(blob);
        
        // Update the social preview meta tag
        updateMetaImage(url);
        
        // Optionally, trigger download for manual use
        // This is commented out by default but can be enabled for testing
        // downloadImage(url, 'timeless-love-social-preview.png');
      }
    });
  };

  const updateMetaImage = (imageUrl: string) => {
    // Update Open Graph image
    let ogImage = document.querySelector('meta[property="og:image"]');
    if (!ogImage) {
      ogImage = document.createElement('meta');
      (ogImage as HTMLMetaElement).setAttribute('property', 'og:image');
      document.head.appendChild(ogImage);
    }
    (ogImage as HTMLMetaElement).setAttribute('content', imageUrl);

    // Update Twitter image
    let twitterImage = document.querySelector('meta[name="twitter:image"]');
    if (!twitterImage) {
      twitterImage = document.createElement('meta');
      (twitterImage as HTMLMetaElement).setAttribute('name', 'twitter:image');
      document.head.appendChild(twitterImage);
    }
    (twitterImage as HTMLMetaElement).setAttribute('content', imageUrl);
  };

  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return null; // This component doesn't render anything visible
}

/**
 * Static Social Preview Image Generator
 * 
 * Call this function to generate and download a social preview image
 * for use as a static asset in your project.
 */
export function generateStaticSocialPreview(): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    console.error('Failed to get canvas context');
    return;
  }

  // Background gradient (cream to white)
  const gradient = ctx.createLinearGradient(0, 0, 1200, 630);
  gradient.addColorStop(0, '#f8f5f1');
  gradient.addColorStop(1, '#ffffff');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1200, 630);

  // Draw decorative circle (top right)
  ctx.fillStyle = '#5b8fa3';
  ctx.globalAlpha = 0.1;
  ctx.beginPath();
  ctx.arc(1000, 150, 300, 0, 2 * Math.PI);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Draw decorative circle (bottom left)
  ctx.fillStyle = '#ff9f7f';
  ctx.globalAlpha = 0.1;
  ctx.beginPath();
  ctx.arc(200, 500, 250, 0, 2 * Math.PI);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Draw heart icon in circle
  const heartCenterX = 600;
  const heartCenterY = 200;
  
  // Circle background for heart
  ctx.fillStyle = '#5b8fa3';
  ctx.beginPath();
  ctx.arc(heartCenterX, heartCenterY, 80, 0, 2 * Math.PI);
  ctx.fill();

  // Heart emoji
  ctx.font = 'bold 120px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('❤️', heartCenterX, heartCenterY);

  // Brand name
  ctx.fillStyle = '#2c2c2c';
  ctx.font = 'bold 72px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Timeless Love', 600, 340);

  // Tagline/Description
  ctx.fillStyle = '#6b7280';
  ctx.font = '32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  
  const description = 'A family-centered memory preservation platform';
  const description2 = 'designed to help parents securely record, upload, and share';
  const description3 = 'cherished messages, photos, videos, and written notes for their children.';
  
  ctx.fillText(description, 600, 420);
  ctx.fillText(description2, 600, 465);
  ctx.fillText(description3, 600, 510);

  // Bottom accent line
  ctx.strokeStyle = '#ff9f7f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(350, 560);
  ctx.lineTo(850, 560);
  ctx.stroke();

  // Download the image
  canvas.toBlob((blob) => {
    if (blob) {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'timeless-love-social-preview.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      console.log('✅ Social preview image downloaded successfully!');
      console.log('📁 Save this image to your public folder as: /social-preview.png');
    }
  });
}

// Export a function to be called from browser console
if (typeof window !== 'undefined') {
  (window as any).generateSocialPreview = generateStaticSocialPreview;
}
