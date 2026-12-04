import { Clock3 } from 'lucide-react';
import restaurant from '../data/restaurant.json';
import Hours from './Hours';

export default function RestaurantIntro() {
  return <div className="menu-intro"><div className="container"><div className="menu-masthead">
    <div><p className="carta-location">{restaurant.name} · El Algar</p>
      <h2 id="menu-title">La carta del <em>Pozo</em></h2>
      <p className="carta-prompt">Elige por dónde empezar</p></div>
    <div className="menu-hours"><Clock3 size={20} aria-hidden="true" /><div><span className="hours-label">Horario</span><Hours /></div></div>
  </div></div></div>;
}
