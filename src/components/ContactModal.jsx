'use client';

import { useRef } from 'react';
import { ArrowUpRight, Phone, X } from 'lucide-react';
import { WhatsAppIcon } from './Brand';
import { formatPhone, whatsappUrl } from '../utils/format';
import restaurant from '../data/restaurant.json';

export default function ContactModal() {
  const dialog = useRef(null);
  const trigger = useRef(null);

  function open(event) {
    if (!dialog.current?.showModal) return;
    event.preventDefault();
    dialog.current.showModal();
  }

  function close() {
    dialog.current?.close();
  }

  return (
    <>
      <a className="order-button" ref={trigger} href={'tel:' + restaurant.phones[0]} aria-haspopup="dialog" onClick={open}>Haz tu pedido <ArrowUpRight size={15} aria-hidden="true" /></a>
      <dialog
        className="order-dialog" ref={dialog} aria-labelledby="order-title"
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}
        onClose={() => trigger.current?.focus({ preventScroll: true })}
      >
        <div className="dialog-sheet">
          <button className="dialog-close icon-button" type="button" aria-label="Cerrar" onClick={close}><X size={21} /></button>
          <p className="eyebrow">{restaurant.name}</p>
          <h2 id="order-title">Haz tu <em>pedido.</em></h2>
          <p className="dialog-description">Llámanos para hacer tu pedido.</p>
          <div className="contact-options">
            {restaurant.phones.map(number => (
              <a key={number} href={'tel:' + number}><Phone size={20} aria-hidden="true" /><span>Llamar al {formatPhone(number)}</span></a>
            ))}
            <a href={whatsappUrl(restaurant.whatsapp)} target="_blank" rel="noreferrer"><WhatsAppIcon /><span>Contactar por WhatsApp</span></a>
          </div>
        </div>
      </dialog>
    </>
  );
}
