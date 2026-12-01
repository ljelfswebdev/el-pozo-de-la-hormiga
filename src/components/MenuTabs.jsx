'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, List } from 'lucide-react';

export default function MenuTabs({ categories, selected, onSelect, label = 'Categorías de la carta' }) {
  const scroller = useRef(null);
  const tabs = useRef([]);
  const indicator = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  useLayoutEffect(() => {
    const track = scroller.current;
    const active = tabs.current[categories.findIndex(category => category.id === selected)];
    if (!active) return;
    function measure() {
      indicator.current.style.width = active.offsetWidth + 'px';
      indicator.current.style.transform = 'translateX(' + active.offsetLeft + 'px)';
      indicator.current.dataset.ready = '';
      const left = track.scrollLeft > 2;
      const right = track.scrollLeft + track.clientWidth < track.scrollWidth - 2;
      setEdges(previous => previous.left === left && previous.right === right ? previous : { left, right });
    }
    const scrollToActive = (resized = false) => {
      const start = active.offsetLeft, end = start + active.offsetWidth;
      if (start < track.scrollLeft + 22 || end > track.scrollLeft + track.clientWidth - 22) {
        track.scrollTo({ left: start - (track.clientWidth - active.offsetWidth) / 2, behavior: resized || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }
    };
    measure();
    scrollToActive();
    const observer = new ResizeObserver(() => { measure(); scrollToActive(true); });
    observer.observe(track);
    for (const tab of tabs.current) if (tab) observer.observe(tab);
    track.addEventListener('scroll', measure, { passive: true });
    return () => { observer.disconnect(); track.removeEventListener('scroll', measure); };
  }, [selected, categories]);

  function keyboard(event, index) {
    const count = categories.length;
    const next = { ArrowRight: (index + 1) % count, ArrowLeft: (index - 1 + count) % count, Home: 0, End: count - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs.current[next].focus({ preventScroll: true });
    onSelect(categories[next].id);
  }

  function move(direction) {
    const element = scroller.current;
    element.scrollBy({ left: direction * element.clientWidth * .68, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  return (
    <div className="category-bar price-rail">
      <div className="container">
        <div className="rail-layout">
          <div className="category-navigation">
            <div ref={scroller} className="category-scroller">
              <div className="tab-list" role="tablist" aria-label={label}>
                {categories.map((category, index) => (
                  <button
                        key={category.id} id={'tab-' + category.id} role="tab" type="button"
                        aria-controls={'panel-' + category.id} aria-selected={selected === category.id}
                    tabIndex={selected === category.id ? 0 : -1} ref={node => { tabs.current[index] = node; }}
                    onClick={() => onSelect(category.id)} onKeyDown={event => keyboard(event, index)}
                  >{category.name}</button>
                ))}
                <span ref={indicator} className="tab-indicator" aria-hidden="true" />
              </div>
            </div>
            {edges.left && <button type="button" className="tab-scroll tab-scroll-prev" aria-label="Ver categorías anteriores" onClick={() => move(-1)}><ChevronLeft size={17} aria-hidden="true" /></button>}
            {edges.right && <button type="button" className="tab-scroll tab-scroll-next" aria-label="Ver más categorías" onClick={() => move(1)}><ChevronRight size={17} aria-hidden="true" /></button>}
          </div>
          {(edges.left || edges.right) && <label className="rail-picker"><List size={19} aria-hidden="true" />
            <select aria-label={label + ', elegir de la lista'} value={selected} onChange={event => onSelect(event.target.value)}>
              {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>}
        </div>
      </div>
    </div>
  );
}
