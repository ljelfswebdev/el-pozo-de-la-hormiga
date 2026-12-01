# El Pozo de la Hormiga

A single-page Spanish restaurant menu built with the Next.js App Router, JavaScript, Tailwind CSS and Lucide React. The site exports to static files. Fonts, illustrations, the SVG logo and the printed allergen symbols are served locally.

## Run locally

Use Node.js 22.12 or newer and npm. From this folder run

```sh
npm ci
npm run dev
```

Open the address printed by Next.js, usually `http://localhost:3000`.

## Edit the menu

Open `src/data/menu.json`. Each object in the top-level array is a category. Its `items` array supplies dishes in print order. The first category opens by default. A tab selects its menu and preparation. Scroll through that category to read its prices and advance the food preparation.

| Change | Edit |
| --- | --- |
| Set a price | Change the item's numeric `price`, such as `6.5`. The site displays `6,50 €`. |
| Add a dish | Add an object to the category's `items` with a unique `id`, a `name`, and a price. Add `description` when the printed menu supplies ingredients. |
| Remove or reorder a dish | Remove its object or move it within `items`. |
| Add a category | Add an object with a unique URL-friendly `id`, its Spanish `name` and its `items` array. The tabs, dish count and panel update automatically. |
| Remove or reorder a category | Remove its entire object or move it in the top-level array. |
| Set prices for different sizes | Use the category's `priceColumns` and an item's `prices` object. The keys in `prices` match the column IDs. |

One bocadillo entry looks like this.

```json
{
  "id": "pechuga",
  "name": "Pechuga",
  "description": "Tomate, lechuga y pimientos de piquillo.",
  "prices": { "bocadillo": 6, "montadito": null }
}
```

`null` displays a dash and is announced as “No disponible”. Amounts stay numeric throughout the data.

## Restaurant details and branding

- Edit `src/data/restaurant.json` to update the name, phone numbers, WhatsApp number, hours, social details, locale or currency. Use international phone numbers including the leading plus sign. The header, order dialog and footer use this file.
- The printed Facebook details give a page name. The footer displays that name as text. Instagram uses the configured link.
- Edit `src/data/alergenos.json` and `public/alergenos.svg` to maintain the printed legend. The legend applies to the menu as a whole. Staff advise customers on individual dishes.
- Colour and spacing variables live in `src/app/globals.css`, type styles in `src/app/typography.css`, and button styles in `src/app/buttons.css`.
- The homepage opens with a scroll-controlled pizza preparation. `src/components/PizzaStory.jsx` choreographs the dough landing, overhead ingredient assembly, oven and serving stages. The transparent responsive photographs live in `public/hero-pizza/`. The chapter buttons support keyboard navigation. Reduced motion and short landscape screens use manual chapter controls. **Ver la carta** takes guests directly to the menu.
- Each cooking scene matches a category ID in `src/data/preparaciones.json`. The desktop list sits beside a sticky illustration. Phones layer the menu over the sticky illustration with a dark scrim.
- GSAP ScrollTrigger follows the distance scrolled through the selected menu. The canvas blends adjacent source frames, settles at the scroll position and reverses as the reader scrolls back. Short categories have enough space to finish the action with the final dish still in view. Reduced motion shows a still photograph.
- Each scene in `public/preparaciones/` includes a wide sequence and a smaller central crop for portrait phones. The selected scene prioritises a compact overview of the whole action and consecutive strips of original frames ahead of the reader. Full-size detail arrives as bandwidth becomes available. To change a scene, replace its master in `public/cocina/` and run `python3 scripts/build-scene-frames.py` with FFmpeg, FFprobe and cwebp installed. This regenerates both sizes at the original frame rate and updates the manifest.

## Preview on a phone

Connect the Mac and phone to the same Wi-Fi. From the project folder run:

```sh
npm run dev:lan
```

Leave the terminal running and open the **Network** URL printed by Next.js on the phone. This uses the Mac’s local IP and port 3000. The development configuration allows the Mac’s local interface addresses. A server already running on that port can be used directly.


## Notes from the printed menu

All five original photographs were used for the logo, contact panel, legend and 91 dishes. The printed prices were legible. The three bocadillo-only items are Pechuga, Lomo Normal and Lomo Especial.

The wording “choriza” under Fronterizo, “cebolla, crujiente” under Angus Completa, “2-P” under Fritura de pescado, and the dessert name “3 chocolate” are retained for the restaurant to confirm. The leaflet lists two daily service periods without specifying opening days.

## Build, preview and deploy

```sh
npm run build
npm run preview
```

The build generates `out/`. The preview command uses Python 3 to serve that directory at `http://127.0.0.1:3000`. Stop the development server first if it already occupies that port.

Deploy the **contents of `out/`** at the root of a static host, keeping `_next/`, `preparaciones/`, `cocina/`, `images/`, `fonts/` and the SVG files beside `index.html`. A Git-based host can run `npm ci`, then `npm run build`, and publish `out`.

When the restaurant's final domain is known, set `NEXT_PUBLIC_SITE_URL` to its full HTTPS origin in the deployment environment and rebuild. The build uses it for the canonical URL and absolute Open Graph image URL. Rebuild and publish after each JSON change.
# el-pozo-de-la-hormiga
