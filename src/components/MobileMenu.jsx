import { useEffect, useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import MenuCategory from './MenuCategory';

export default function MobileMenu({ categories }) {
  const rail = useRef(null);
  const list = useRef(null);
  const holdForJump = useRef(null);

  useEffect(() => {
    const element = rail.current;
    let lastY = Math.max(0, window.scrollY);
    let turningPoint = lastY;
    let direction = 0;
    let frame = 0;
    let jumpTimer;
    let jumping = false;

    function holdUntilSettled() {
      jumping = true;
      clearTimeout(jumpTimer);
      jumpTimer = setTimeout(() => { jumping = false; }, 150);
    }

    holdForJump.current = holdUntilSettled;

    function update() {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const nextDirection = Math.sign(y - lastY);
      if (nextDirection && nextDirection !== direction) {
        direction = nextDirection;
        turningPoint = lastY;
      }
      lastY = y;

      const railHeight = element.offsetHeight;
      const atMenu = railHeight && list.current.getBoundingClientRect().top - railHeight <= element.getBoundingClientRect().top + 1;
      if (!atMenu) {
        delete element.dataset.hidden;
      } else if (jumping || !direction || (direction > 0 && y - turningPoint >= 10)) {
        element.dataset.hidden = '';
      } else if (direction < 0 && turningPoint - y >= 10) {
        delete element.dataset.hidden;
      }
    }

    function onScroll() {
      if (jumping) holdUntilSettled();
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
      clearTimeout(jumpTimer);
      holdForJump.current = null;
    };
  }, []);

  return (
    <>
      <div className="mobile-menu-rail" ref={rail}>
        <nav className="mobile-menu-nav" aria-label="Categorías de la carta">
          <div className="container">
            <div className="mobile-menu-links">
              {categories.map(({ name, id }) => (
                <a key={id} className="menu-jump-link" href={'#carta-' + id} onClick={() => holdForJump.current?.()}>
                  {name}<ArrowDown size={15} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </nav>
      </div>
      <div className="mobile-menu-list" ref={list}>
        <div className="container">
          {categories.map(category => (
            <section key={category.id} className="category-panel" id={'carta-' + category.id} tabIndex={-1}>
              <MenuCategory category={category} singleColumn />
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
