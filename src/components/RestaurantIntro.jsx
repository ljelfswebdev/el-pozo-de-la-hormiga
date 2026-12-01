import { Clock3 } from 'lucide-react';
import restaurant from '../data/restaurant.json';
import Hours from './Hours';

export default function RestaurantIntro() {
  return <div className="menu-intro"><div className="container"><div className="menu-masthead">
    <div><p className="eyebrow"><span className="red-rule" aria-hidden="true" />{restaurant.name}</p><h1 id="menu-title">Nuestra <em>carta.</em></h1></div>
    <div className="menu-hours"><Clock3 size={20} aria-hidden="true" /><div><span className="hours-label">Horario</span><Hours /></div></div>
  </div></div></div>;
}
