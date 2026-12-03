'use client';

import { useLayoutEffect, useRef } from 'react';
import { ArrowDown, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const chapters = [
  { name: 'Masa', at: 0, label: 'Ver la masa' },
  { name: 'Ingredientes', at: 0.56, label: 'Ver los ingredientes' },
  { name: 'Horno', at: 0.755, label: 'Ver el horno' },
  { name: 'A la mesa', at: 1, label: 'Ver la pizza terminada' },
];

const dir = '/hero-pizza/';
// Each crop is one photographed topping. Positions are measured from the
// registered overhead photo, so every piece lands in its original place.
const toppings = [
  [22.762, 9.336], [57.253, 14.660], [11.806, 33.179], [35.108, 30.247],
  [63.349, 36.420], [23.071, 56.404], [52.623, 54.552], [39.969, 8.565],
  [12.963, 20.756], [52.623, 32.253], [18.827, 44.599], [38.503, 53.858],
];

// The first photograph is in the server HTML. Only approaching chapters request
// their photographic layers. The browser picks one rendition per viewport.
function Photo({ name, widths, size, width, height, className, style, group, first = false }) {
  const url = dir + name + (widths ? '-' + widths[0] : '') + '.webp';
  const set = widths?.map(w => dir + name + '-' + w + '.webp ' + w + 'w').join(', ');
  return <img className={className} style={style} alt="" width={width} height={height} decoding="async"
    src={first ? url : undefined} srcSet={first ? set : undefined} sizes={size}
    data-src={first ? undefined : url} data-srcset={first ? undefined : set} data-group={group}
    fetchPriority={first ? 'high' : undefined} draggable="false" />;
}

function PizzaArtwork() {
  const overhead = { widths: [540, 960], width: 960, height: 960,
    size: '(max-width: 760px) 82vw, (max-width: 1100px) 46vw, 580px', group: 'ingredients' };
  return <div className="pizza-artwork" aria-hidden="true">
    <div className="pizza-set set-tomato" />
    <div className="pizza-set set-oven">
      <Photo name="oven" widths={[720, 1280]} width={1280} height={853} size="100vw" group="oven" />
    </div>
    <div className="pizza-set set-serve" />
    <div className="pizza-camera"><div className="pizza-rig">
      <div className="dough-shadow" />
      <div className="dough-boule">
        <Photo name="dough-ball" widths={[720, 1080]} width={1080} height={1011}
          size="(max-width: 760px) 54vw, (max-width: 1050px) 30vw, 410px" first />
      </div>
      <div className="assembly-plane">
        <Photo name="top-dough" {...overhead} className="top-base" />
        <Photo name="top-tomato" {...overhead} className="top-tomato" />
        <canvas className="sauce-spiral" width="540" height="540" />
        <div className="flying-toppings">
          {toppings.map(([x, y], i) => <span key={i} className="falling-piece" style={{ left: x + '%', top: y + '%' }}>
            <Photo name="toppings" {...overhead} style={{ left: -(i % 4) * 100 + '%', top: -Math.floor(i / 4) * 100 + '%' }} />
          </span>)}
        </div>
      </div>
      <div className="served-shadow" />
      <div className="served-pizza">
        <Photo name="baked" widths={[720, 1280]} width={1280} height={720}
          size="(max-width: 760px) 91vw, (max-width: 1100px) 56vw, 765px" group="oven" />
      </div>
    </div></div>
  </div>;
}

function Ingredients() {
  return <div className="ingredient-notes" aria-hidden="true">
    <span className="note-tomato">Tomate</span><span className="note-mozzarella">Mozzarella</span>
    <span className="note-basil">Albahaca</span>
  </div>;
}

function makeSpiral(stage) {
  const canvas = stage.querySelector('.sauce-spiral');
  const tomato = stage.querySelector('.top-tomato');
  const context = canvas.getContext('2d');
  const size = 960;
  canvas.width = canvas.height = size;
  const steps = 180;
  const path = Array.from({ length: steps + 1 }, (_, i) => {
    const fraction = i / steps, angle = fraction * Math.PI * 2 * 2.75 - 0.85;
    const radius = 0.425 * fraction;
    return [(0.5 + radius * Math.cos(angle)) * size, (0.5 + radius * Math.sin(angle)) * size];
  });
  let amount = -1;
  function draw(fraction) {
    const t = Math.min(1, Math.max(0, fraction));
    if (!context || !tomato.naturalWidth || t === amount) return;
    amount = t;
    context.clearRect(0, 0, size, size);
    if (t <= 0 || t >= 1) return;
    context.beginPath();
    context.moveTo(...path[0]);
    const last = steps * t;
    for (let i = 1; i <= Math.floor(last); i++) context.lineTo(...path[i]);
    const i = Math.floor(last), a = path[i], b = path[i + 1];
    context.lineTo(a[0] + (b[0] - a[0]) * (last - i), a[1] + (b[1] - a[1]) * (last - i));
    context.lineCap = context.lineJoin = 'round';
    context.lineWidth = size * 0.18 * Math.min(1, t * 12);
    context.stroke();
    context.globalCompositeOperation = 'source-in';
    context.drawImage(tomato, 0, 0, size, size);
    context.globalCompositeOperation = 'source-over';
  }
  return { draw, available: Boolean(context), tomato };
}

export default function PizzaStory() {
  const root = useRef(null), controls = useRef(null);
  useLayoutEffect(() => {
    const story = root.current, stage = story.querySelector('.pizza-stage');
    const panels = [...stage.querySelectorAll('.story-panel')];
    const buttons = [...stage.querySelectorAll('.chapter-button')];
    const nextLabel = stage.querySelector('.journey-next-label');
    const counter = stage.querySelector('.chapter-current');
    const spiral = makeSpiral(stage);
    const loaded = new Set();
    const load = group => {
      if (loaded.has(group)) return;
      loaded.add(group);
      for (const photo of stage.querySelectorAll('img[data-group="' + group + '"]')) {
        if (photo.dataset.srcset) photo.srcset = photo.dataset.srcset;
        photo.src = photo.dataset.src;
      }
    };
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add({
      small: '(max-width: 760px) and (orientation: portrait)',
      tablet: '(min-width: 761px) and (max-width: 980px)',
      short: '(max-height: 480px)',
      reduced: '(prefers-reduced-motion: reduce)',
      always: 'all',
    }, ({ conditions }) => {
      const small = conditions.small, short = conditions.short;
      const manual = short || conditions.reduced;
      story.dataset.mode = manual ? 'manual' : 'scroll';
      const film = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } });
      const select = gsap.utils.selector(stage);
      const camera = select('.pizza-camera'), plane = select('.assembly-plane');
      const boule = select('.dough-boule'), shadow = select('.dough-shadow');
      const tomato = select('.top-tomato');
      const cooked = select('.served-pizza'), cast = select('.served-shadow');
      const intro = panels[0], assembly = panels[1], oven = panels[2], serve = panels[3];
      const spread = { value: 0 };
      const paintSauce = () => spiral.draw(spread.value);
      spiral.tomato.addEventListener('load', paintSauce);
      const homeX = small ? 54 : 73, homeY = small ? 64 : 48;
      const finishX = small ? 50 : conditions.tablet ? 69 : homeX;
      const assemblyY = small ? 54 : short ? 55 : 55;
      const ovenY = small ? 67 : 69, finishY = small ? 65 : 51;
      // Keep 2D photo transforms consistent between moving and settled poses.
      gsap.set([...camera, ...boule, ...cooked, ...select('.falling-piece'), ...select('.pizza-set')], { force3D: false });
      gsap.set(camera, { x: 0, y: 0, xPercent: homeX, yPercent: homeY });
      gsap.set([intro, serve], { y: 0, yPercent: small ? 0 : -50 });
      gsap.set(plane, { autoAlpha: 0, scale: 0.68, rotationX: 66, rotationZ: -26 });
      gsap.set([...tomato, ...cooked, ...cast, ...panels.slice(1), ...select('.ingredient-notes span')], { autoAlpha: 0 });
      gsap.set(select('.pizza-set'), { y: 0, yPercent: 101 });
      gsap.set(select('.falling-piece'), { autoAlpha: 0 });

      // The ball, overhead base and baked pizza share one moving camera pivot.
      film.to(boule, { yPercent: 20, rotation: 12, duration: 0.105, ease: 'power2.in' }, 0)
        .to(shadow, { scaleX: 0.77, opacity: 0.66, duration: 0.12 }, 0)
        .to(boule, { yPercent: 29, scaleX: 1.25, scaleY: 0.58, duration: 0.053 }, 0.105)
        .to(boule, { autoAlpha: 0, scaleX: 1.38, scaleY: 0.28, duration: 0.055 }, 0.154)
        .to(shadow, { autoAlpha: 0, duration: 0.065 }, 0.16)
        .to(intro, { autoAlpha: 0, y: small ? -22 : -48, duration: 0.085 }, 0.095)
        .to(select('.set-tomato'), { yPercent: 0, duration: 0.12 }, 0.148)
        .to(camera, { xPercent: 50, yPercent: assemblyY, duration: 0.155 }, 0.14)
        .to(plane, { autoAlpha: 1, duration: 0.057 }, 0.155)
        .to(plane, { rotationX: 0, rotationZ: 0, scale: 1, duration: 0.15 }, 0.165)
        .fromTo(assembly, { y: 25 }, { y: 0, autoAlpha: 1, duration: 0.083 }, 0.22)
        .to(spread, { value: 1, duration: 0.19, ease: 'none', onUpdate: paintSauce }, 0.274)
        .to(tomato, { autoAlpha: 1, duration: spiral.available ? 0.014 : 0.15 }, spiral.available ? 0.45 : 0.294);
      select('.falling-piece').forEach((node, i) => {
        const herb = i >= 7, side = i % 2 ? 1 : -1, at = 0.365 + i * 0.01;
        film.fromTo(node, { xPercent: side * (herb ? 58 : 31), yPercent: herb ? -140 : -88,
          rotation: side * (herb ? 64 : 28), scale: 1.15 },
        { xPercent: 0, yPercent: 0, rotation: 0, scale: 1, duration: 0.076, ease: 'power2.out' }, at)
          .to(node, { autoAlpha: 1, duration: 0.014 }, at);
      });
      film.to(select('.note-tomato'), { autoAlpha: 1, duration: 0.029 }, 0.304)
        .to(select('.note-mozzarella'), { autoAlpha: 1, duration: 0.032 }, 0.408)
        .to(select('.note-basil'), { autoAlpha: 1, duration: 0.031 }, 0.478)
        .to([assembly, ...select('.ingredient-notes span')], { autoAlpha: 0, y: -15, duration: 0.055 }, 0.58)
        .to(select('.set-oven'), { yPercent: 0, duration: 0.11 }, 0.588)
        .to(camera, { xPercent: 50, yPercent: ovenY, duration: 0.13 }, 0.586)
        .to(plane, { rotationX: 55, rotationZ: 8, scale: 0.87, duration: 0.101 }, 0.582)
        .to(plane, { autoAlpha: 0, duration: 0.055 }, 0.644)
        .fromTo(cooked, { scale: 0.61, rotation: -6 }, { scale: 0.88, rotation: -3, autoAlpha: 1, duration: 0.09 }, 0.644)
        .to(cast, { autoAlpha: 0.8, duration: 0.06 }, 0.66)
        .fromTo(oven, { y: 20 }, { y: 0, autoAlpha: 1, duration: 0.06 }, 0.677)
        .to(cooked, { scale: 0.94, rotation: 0, duration: 0.107 }, 0.734)
        .to(oven, { autoAlpha: 0, y: -20, duration: 0.055 }, 0.837)
        .to(select('.set-serve'), { yPercent: 0, duration: 0.105 }, 0.849)
        .to(camera, { xPercent: finishX, yPercent: finishY, duration: 0.111 }, 0.858)
        .to(cooked, { scale: small ? 0.94 : 1.08, rotation: small ? -6 : -8, duration: 0.14 }, 0.85)
        .to(cast, { autoAlpha: 0.42, scaleX: 0.96, duration: 0.095 }, 0.87)
        .fromTo(serve, { y: 22 }, { y: 0, autoAlpha: 1, duration: 0.065 }, 0.918)
        .fromTo(select('.journey-fill'), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 0);

      let current = -1;
      function announce(progress) {
        if (progress > 0.018) load('ingredients');
        if (progress > 0.37) load('oven');
        const next = progress < 0.214 ? 0 : progress < 0.637 ? 1 : progress < 0.897 ? 2 : 3;
        if (next === current) return;
        current = next;
        story.dataset.chapter = String(next);
        panels.forEach((panel, i) => {
          panel.inert = i !== next;
          panel.setAttribute('aria-hidden', String(i !== next));
        });
        buttons.forEach((button, i) => {
          if (i === next) button.setAttribute('aria-current', 'step');
          else button.removeAttribute('aria-current');
        });
        counter.textContent = String(next + 1).padStart(2, '0');
        nextLabel.textContent = next === 3 ? 'Ver la carta' : manual ? 'Siguiente paso' : 'Sigue la preparación';
      }
      film.eventCallback('onUpdate', () => announce(film.progress()));
      announce(0);
      const header = document.querySelector('.site-header');
      const trigger = manual ? null : ScrollTrigger.create({
        id: 'pizza-story', trigger: story, animation: film, scrub: small ? 0.28 : 0.44,
        start: () => 'top ' + header.offsetHeight + 'px',
        end: () => '+=' + Math.max(1, story.offsetHeight - stage.offsetHeight),
        onUpdate: self => {
          if (self.progress > 0.015) load('ingredients');
          if (self.progress > 0.36) load('oven');
        },
      });
      let warmup = 0;
      const near = new IntersectionObserver(([entry]) => {
        clearTimeout(warmup);
        if (entry.isIntersecting && !manual && !navigator.connection?.saveData) {
          warmup = setTimeout(() => load('ingredients'), 350);
        }
      });
      near.observe(stage);
      function go(index) {
        if (index >= chapters.length) {
          document.getElementById('carta')?.scrollIntoView({ behavior: conditions.reduced ? 'instant' : 'smooth' });
          return;
        }
        if (index > 0) load('ingredients');
        if (index > 1) load('oven');
        const at = chapters[index].at;
        if (manual) film.progress(at);
        else window.scrollTo({ top: trigger.start + at * (trigger.end - trigger.start), behavior: 'smooth' });
      }
      controls.current = { go, next: () => go(current + 1) };
      let width = stage.offsetWidth, height = stage.offsetHeight;
      const resize = new ResizeObserver(() => {
        if (width === stage.offsetWidth && height === stage.offsetHeight) return;
        width = stage.offsetWidth;
        height = stage.offsetHeight;
        trigger?.refresh();
      });
      resize.observe(stage);
      return () => {
        clearTimeout(warmup);
        near.disconnect();
        resize.disconnect();
        spiral.tomato.removeEventListener('load', paintSauce);
        controls.current = null;
        delete story.dataset.mode;
      };
    }, story);
    return () => media.revert();
  }, []);

  return <section className="pizza-story" id="cocina" aria-label="Así preparamos la pizza" ref={root} data-chapter="0">
    <div className="pizza-stage">
      <PizzaArtwork />
      <div className="story-panel chapter-intro" aria-hidden="false">
        <p className="story-eyebrow"><i />Desde nuestra cocina</p>
        <h1 className="story-title">La carta<br />del <em>Pozo</em></h1>
        <p className="story-description">Prueba nuestras pizzas caseras</p>
        <a className="story-button" href="#carta">Ver la carta <ArrowUpRight size={18} /></a>
      </div>
      <div className="story-panel chapter-ingredients" aria-hidden="true" inert>
        <h2 className="story-secondary">Capa a <em>capa.</em></h2>
      </div>
      <Ingredients />
      <div className="story-panel chapter-oven" aria-hidden="true" inert>
        <p className="story-eyebrow"><i />La cocción</p>
        <h2 className="story-secondary">Al calor del <em>horno.</em></h2>
      </div>
      <div className="story-panel chapter-serve" aria-hidden="true" inert>
        <p className="story-eyebrow"><i />Recién hecha</p>
        <h2 className="story-title">A la <em>mesa.</em></h2>
        <p className="story-description">La pizza está lista. ¿Qué te apetece pedir?</p>
        <a className="story-button" href="#carta">Explorar la carta <ArrowDownRight size={18} /></a>
      </div>
      <div className="story-controls">
        <div className="journey-track" aria-hidden="true"><i className="journey-fill" /></div>
        <button type="button" className="journey-next" onClick={() => controls.current?.next()}>
          <span className="journey-arrow"><ArrowDown size={16} /></span><span className="journey-next-label">Sigue la preparación</span>
        </button>
        <div className="chapter-selector" role="group" aria-label="Pasos de la pizza">
          <span className="journey-counter" aria-hidden="true"><b className="chapter-current">01</b> / 04</span>
          {chapters.map((chapter, i) => <button type="button" className="chapter-button" key={chapter.name}
            aria-label={chapter.label} aria-current={i === 0 ? 'step' : undefined}
            onClick={() => controls.current?.go(i)}><span>{chapter.name}</span></button>)}
        </div>
      </div>
    </div>
  </section>;
}
