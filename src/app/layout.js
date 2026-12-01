import './globals.css';
import './kitchen.css';
import './pizza-story.css';
import './carta.css';
import restaurant from '../data/restaurant.json';

const title = 'Nuestra carta · ' + restaurant.name;
const description = 'Entra en la cocina de ' + restaurant.name + '. Descubre cómo se prepara la pizza, consulta nuestra carta y haz tu pedido.';
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://el-pozo-de-la-hormiga.vercel.app';

export const metadata = {
  title,
  description,
  metadataBase: new URL(siteUrl),
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website', title, description, siteName: restaurant.name, locale: restaurant.locale.replace('-', '_'),
    url: '/',
    images: [{ url: '/images/carta-social.jpg', width: 1200, height: 630, alt: 'Así nace una pizza en ' + restaurant.name }],
  },
  icons: { icon: { url: '/icon.svg', type: 'image/svg+xml' } },
};

export const viewport = { themeColor: '#f5efdf' };

export default function RootLayout({ children }) {
  return (
    <html lang={restaurant.locale.split('-')[0]} suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/dm-sans-latin-variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body id="inicio">{children}</body>
    </html>
  );
}
