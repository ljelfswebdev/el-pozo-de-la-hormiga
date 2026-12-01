import './globals.css';
import './kitchen.css';
import restaurant from '../data/restaurant.json';
import { openingScript } from '../components/MenuOpening';

const title = 'Nuestra carta · ' + restaurant.name;
const description = 'Consulta la carta de ' + restaurant.name + ', los precios y el horario. Elige tus platos y haz tu pedido por teléfono.';
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata = {
  title,
  description,
  ...(siteUrl && { metadataBase: new URL(siteUrl), alternates: { canonical: '/' } }),
  openGraph: {
    type: 'website', title, description, siteName: restaurant.name, locale: restaurant.locale.replace('-', '_'),
    ...(siteUrl && { url: '/', images: [{ url: '/images/carta-social.jpg', width: 1200, height: 630, alt: 'La carta de ' + restaurant.name }] }),
  },
  icons: { icon: { url: '/icon.svg', type: 'image/svg+xml' } },
};

export const viewport = { themeColor: '#24231f' };

export default function RootLayout({ children }) {
  return (
    <html lang={restaurant.locale.split('-')[0]} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: openingScript }} />
        <link rel="preload" href="/fonts/dm-sans-latin-variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body id="inicio">{children}</body>
    </html>
  );
}
