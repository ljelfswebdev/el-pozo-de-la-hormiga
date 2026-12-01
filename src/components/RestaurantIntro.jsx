import { Clock3 } from 'lucide-react';
import Hours from './Hours';

export default function RestaurantIntro({ categories }) {
  return <div className="menu-intro"><div className="container"><div className="menu-masthead">
    <div><p className="carta-count">{categories.length} categorías <span aria-hidden="true">·</span> {categories.reduce((total, category) => total + category.items.length, 0)} platos</p>
      <h2 id="menu-title">Nuestra <em>carta.</em></h2></div>
    <div className="menu-hours"><Clock3 size={20} aria-hidden="true" /><div><span className="hours-label">Horario</span><Hours /></div></div>
  </div></div></div>;
}
