import { Phone } from 'lucide-react';
import restaurant from '../data/restaurant.json';
import { formatPhone, whatsappUrl } from '../utils/format';
import { Logo, WhatsAppIcon } from './Brand';
import ContactModal from './ContactModal';

export default function Header() {
  return (
    <header className="site-header">
      <div className="container">
        <div className="header-inner flex items-center justify-between gap-4">
          <a className="brand-home" href="#inicio" aria-label={restaurant.name + ', inicio'}><Logo className="header-logo-wide" /><Logo stacked className="header-logo-compact" /></a>
          <div className="header-actions flex items-center">
            <a className="icon-button header-icon" href={'tel:' + restaurant.phones[0]} aria-label={'Llamar al ' + formatPhone(restaurant.phones[0])}><Phone size={18} strokeWidth={1.7} aria-hidden="true" /></a>
            <a className="icon-button header-icon" href={whatsappUrl(restaurant.whatsapp)} aria-label="Contactar por WhatsApp" target="_blank" rel="noreferrer"><WhatsAppIcon /></a>
            <span className="header-divider" aria-hidden="true" />
            <ContactModal />
          </div>
        </div>
      </div>
    </header>
  );
}
