import type { MetadataRoute } from 'next';

// Lets people "Add to Home Screen" / install the website as an app (works on iPhone Safari and Android Chrome).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ClaimDesk',
    short_name: 'ClaimDesk',
    description: 'Cargo claims for freight forwarders',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#F3F5FA',
    theme_color: '#2F5BFF',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  };
}
