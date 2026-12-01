'use client';

import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createPreparationRenderer } from '../utils/preparationFrames';

const overlayLayout = '(max-width: 800px), (max-width: 950px) and (max-height: 500px) and (hover: none)';
const portraitCrop = '(max-width: 800px) and (max-aspect-ratio: 2/3)';

export default function ScrollPreparation({ scene }) {
  const side = useRef(null), canvas = useRef(null), phases = useRef(null);
  useLayoutEffect(() => {
    const sticky = side.current, art = canvas.current, frames = scene.frames;
    const host = sticky?.closest('.category-layout');
    if (!host || !art || !frames) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add({ motion: '(prefers-reduced-motion: no-preference)', overlay: overlayLayout, portrait: portraitCrop }, ({ conditions }) => {
      if (!conditions.motion) return;
      const profile = conditions.portrait ? frames.portrait : frames.wide;
      const playhead = { frame: 0 };
      const last = frames.count - 1;
      const labels = conditions.overlay ? [] : Array.from(phases.current.children);
      let visible = false, near = false, repaint = 0, phase = -1, fill = -1;

      const renderer = createPreparationRenderer(art, frames, profile, () => {
        if (visible && !repaint) repaint = requestAnimationFrame(() => { repaint = 0; paint(); });
      });
      if (!renderer) return;

      function paint() {
        if (!visible) return;
        renderer.paint(playhead.frame);
        if (!labels.length) return;
        const steps = last ? playhead.frame / last * labels.length : 0;
        const current = Math.min(labels.length - 1, Math.floor(steps));
        if (current !== phase) {
          labels.forEach((label, i) => {
            if (i === current) label.setAttribute('aria-current', 'step');
            else label.removeAttribute('aria-current');
            label.style.setProperty('--filled', i < current ? 1 : 0);
          });
          phase = current;
          fill = -1;
        }
        const next = Math.round((steps - current) * 1000) / 1000;
        if (fill !== next) { labels[current].style.setProperty('--filled', next); fill = next; }
      }

      const header = document.querySelector('.site-header');
      const rail = host.parentElement.querySelector('.category-bar');
      const navigationHeight = () => header.offsetHeight + rail.offsetHeight;
      const room = () => conditions.overlay ? sticky.offsetHeight : document.documentElement.clientHeight - navigationHeight();
      const motion = gsap.to(playhead, { frame: last, duration: 1, ease: 'none', paused: true, onUpdate: paint });
      const prepare = self => renderer.prepare(self.progress * last, self.direction || 1);
      const scroll = ScrollTrigger.create({
        id: 'selected-preparation', trigger: host, animation: motion, scrub: 0.14,
        start: () => 'top ' + navigationHeight() + 'px',
        end: () => '+=' + Math.max(1, host.offsetHeight - room()),
        onUpdate: prepare, onRefresh: prepare,
      });

      function visibility() {
        visible = near && !document.hidden;
        renderer.setVisible(visible);
        if (visible) { prepare(scroll); paint(); }
      }
      const box = sticky.getBoundingClientRect();
      near = box.bottom >= -160 && box.top <= document.documentElement.clientHeight + 160;
      visibility();
      const observer = new IntersectionObserver(([entry]) => {
        near = entry.isIntersecting;
        visibility();
      }, { rootMargin: '160px 0px' });
      observer.observe(sticky);
      // The sticky mobile stage uses svh. A collapsing URL bar must not change
      // the frame under the reader's finger or trigger a canvas reallocation.
      let width = host.offsetWidth, height = host.offsetHeight;
      const resize = new ResizeObserver(() => {
        if (width === host.offsetWidth && height === host.offsetHeight) return;
        width = host.offsetWidth;
        height = host.offsetHeight;
        scroll.refresh();
      });
      resize.observe(host);
      document.addEventListener('visibilitychange', visibility);
      return () => {
        visible = false;
        observer.disconnect();
        resize.disconnect();
        document.removeEventListener('visibilitychange', visibility);
        cancelAnimationFrame(repaint);
        renderer.destroy();
      };
    });
    return () => media.revert();
  }, [scene]);

  return <aside className="prep-side" ref={side} aria-label={'Preparación de ' + scene.title + ' ' + scene.accent}>
    <figure className="prep-figure">
      <div className="prep-art">
        <picture><source media="(prefers-reduced-motion: reduce)" srcSet={scene.poster} />
          <img src={scene.frames?.start || scene.poster} alt={scene.alt} width="720" height="450" fetchPriority="high" />
        </picture>
        {scene.frames && <canvas ref={canvas} width={scene.frames.wide.width} height={scene.frames.wide.height} aria-hidden="true" />}
      </div>
      <figcaption>
        <p className="prep-name">{scene.title} <em>{scene.accent}</em></p>
        <ol className="prep-phases" aria-label="Pasos de la preparación" ref={phases}>
          {scene.steps.map((label,i) => <li key={label} aria-current={i === 0 ? 'step' : undefined}><i aria-hidden="true" />{label}</li>)}
        </ol>
      </figcaption>
    </figure>
  </aside>;
}
