import restaurant from '../data/restaurant.json';

export default function RestaurantIntro() {
  return (
    <div className="menu-intro">
      <div className="container">
        <div className="menu-masthead">
          <p className="carta-location">{restaurant.name} · El Algar</p>
          <h2 id="menu-title">La carta del <em>Pozo</em></h2>
          <p className="carta-prompt">Elige por dónde empezar</p>
        </div>
      </div>
    </div>
  );
}
