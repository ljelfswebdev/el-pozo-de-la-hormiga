import { Facebook, Instagram, MapPin, Phone } from 'lucide-react';
import restaurant from '../data/restaurant.json';
import { whatsappUrl } from '../utils/format';
import { Logo, WhatsAppIcon } from './Brand';
import Hours from './Hours';

export default function Footer() {
  const { name, socials, phones, whatsapp, directions } = restaurant;
  return (
    <footer className="site-footer" id="contacto">
      <div className="container">
        <div className="footer-grid grid">
          <div>
            <a href="#inicio" className="footer-brand" aria-label={name + ', inicio'}><Logo stacked /></a>
          </div>
          <div>
            <h2>Ponte en contacto con nosotros</h2>
            <ul>
              <li><a href={directions} target="_blank" rel="noreferrer"><MapPin size={16} aria-hidden="true" />Cómo llegar</a></li>
              <li><a href={whatsappUrl(whatsapp)} target="_blank" rel="noreferrer"><WhatsAppIcon size={17} />Escribir por WhatsApp</a></li>
              <li><a href={'tel:' + phones[0]}><Phone size={16} aria-hidden="true" />Llamar</a></li>
            </ul>
          </div>
          <div id="horario"><h2>Horario</h2><p>Miércoles a domingo</p><Hours /></div>
          <div>
            <h2>Redes sociales</h2>
            <ul>
              <li><a href={socials.instagram} target="_blank" rel="noreferrer"><Instagram size={17} aria-hidden="true" />@{new URL(socials.instagram).pathname.split('/').filter(Boolean).pop()}</a></li>
              <li><a href={socials.facebook} target="_blank" rel="noreferrer"><Facebook size={17} aria-hidden="true" /><span className="sr-only">Facebook. </span>{name}</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-base flex items-center justify-between gap-4"><span>© {new Date().getFullYear()} {name}</span><a href="#inicio">Volver arriba</a></div>
      </div>
    </footer>
  );
}
