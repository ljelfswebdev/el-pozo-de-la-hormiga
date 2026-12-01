import { Logo, Ant } from './Brand';
import { formatPrice } from '../utils/format';

// Runs before the first paint so returning visitors never see a flash of the cover.
export const openingScript = `(() => {
  if (location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    if (sessionStorage.getItem('el-pozo-carta-abierta')) return;
    sessionStorage.setItem('el-pozo-carta-abierta', '1');
  } catch {}
  const root = document.documentElement;
  root.dataset.menuIntro = '';
  const finish = () => {
    delete root.dataset.menuIntro;
    document.removeEventListener('pointerdown', finish, true);
    document.removeEventListener('keydown', finish, true);
  };
  document.addEventListener('pointerdown', finish, true);
  document.addEventListener('keydown', finish, true);
  window.addEventListener('pageshow', event => { if (event.persisted) finish(); });
  document.addEventListener('DOMContentLoaded', () => setTimeout(finish, 2050), {once: true});
})();`;

function PrintedPage({ sections }) {
  return (
    <div className="leaf-face leaf-paper">
      {sections.map(section => (
        <div className="leaf-section" key={section.id}>
          <span className="leaf-heading">{section.name}</span>
          <div className="leaf-entries">
            {section.items.slice(0, 4).map(item => {
              const price = item.price ?? item.prices?.[section.priceColumns?.[0]?.id];
              return <p key={item.id}><span>{item.name}</span><i />{price != null && <b>{formatPrice(price)}</b>}</p>;
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function MenuOpening({ categories }) {
  return (
    <div className="menu-opening" aria-hidden="true">
      <div className="folded-menu">
        <div className="leaf leaf-middle"><PrintedPage sections={categories.slice(3, 6)} /></div>
        <div className="leaf leaf-left">
          <PrintedPage sections={categories.slice(0, 3)} />
          <div className="leaf-face leaf-back leaflet-reverse" />
        </div>
        <div className="leaf leaf-right">
          <PrintedPage sections={categories.slice(6, 9)} />
          <div className="leaf-face leaf-back leaflet-cover">
            <Ant className="cover-ant one" /><Ant className="cover-ant two" />
            <div className="cover-brand"><Logo stacked /><span>La carta</span></div>
            <img className="cover-illustration" src="/images/portada.webp" alt="" width="320" height="213" />
            <Ant className="cover-ant three" />
          </div>
        </div>
      </div>
    </div>
  );
}
