import restaurant from '../data/restaurant.json';
import { Logo } from './Brand';
import ContactModal from './ContactModal';

export default function Header() {
  return (
    <header className="site-header">
      <div className="container">
        <div className="header-inner flex items-center justify-between gap-4">
          <a className="brand-home" href="#inicio" aria-label={restaurant.name + ', inicio'}><Logo className="header-logo-wide" /><Logo stacked className="header-logo-compact" /></a>
          <nav className="header-navigation" aria-label="Navegación principal">
            <a href="#cocina">La cocina</a><a href="#carta">La carta</a><a href="#contacto">Contacto</a>
          </nav>
          <div className="header-actions"><ContactModal /></div>
        </div>
      </div>
    </header>
  );
}
