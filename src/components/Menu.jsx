'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import RestaurantIntro from './RestaurantIntro';
import MobileMenu from './MobileMenu';
import MenuTabs from './MenuTabs';
import MenuCategory from './MenuCategory';
import ScrollPreparation from './ScrollPreparation';
import scenes from '../data/preparaciones.json';

export default function Menu({ categories }) {
  const [selected, setSelected] = useState(categories[0]?.id);
  const panel = useRef(null), menu = useRef(null), returnToStart = useRef(false);
  const category = categories.find(item => item.id === selected);
  const scene = scenes[selected];

  function panelStart() {
    const header = document.querySelector('.site-header')?.offsetHeight || 0;
    const rail = menu.current?.querySelector('.category-bar')?.offsetHeight || 0;
    return Math.max(0, window.scrollY + panel.current.getBoundingClientRect().top - header - rail);
  }
  function select(id) {
    returnToStart.current = panel.current && window.scrollY > panelStart() + 2;
    if (id === selected) {
      if (returnToStart.current) window.scrollTo({top:panelStart(), behavior:'instant'});
      returnToStart.current = false;
    } else setSelected(id);
  }
  useLayoutEffect(() => {
    if (returnToStart.current && panel.current) {
      window.scrollTo({top:panelStart(),behavior:'instant'});
      returnToStart.current = false;
      ScrollTrigger.update();
    }
  }, [selected]);

  if (!category) return <section id="carta" className="container"><p className="empty-menu">Consulta nuestra carta por teléfono.</p></section>;
  return <section id="carta" ref={menu} className="menu-area" aria-labelledby="menu-title" tabIndex={-1}>
    <RestaurantIntro categories={categories} />
    <MobileMenu categories={categories} />
    <MenuTabs categories={categories} selected={selected} onSelect={select} />
    <div className={'category-layout' + (scene ? ' has-preparation' : '')} ref={panel} id={'panel-'+selected}
      role="tabpanel" aria-labelledby={'tab-'+selected} tabIndex={0} data-short={category.items.length <= 7 ? 'true' : undefined}>
      <div className="price-copy">
        <header className="menu-heading">
          <p className="dish-count"><i aria-hidden="true" />{category.items.length} {category.items.length === 1 ? 'plato' : 'platos'}</p>
          <h2>{category.name}</h2>
        </header>
        <MenuCategory category={category} singleColumn showHeading={false} />
      </div>
      {scene && <ScrollPreparation key={selected} scene={scene} />}
    </div>
    {categories.filter(item => item.id !== selected).map(item => <div key={item.id} id={'panel-'+item.id} role="tabpanel" aria-labelledby={'tab-'+item.id} hidden />)}
  </section>;
}
