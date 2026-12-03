import restaurant from '../data/restaurant.json';
import categories from '../data/menu.json';
import PizzaStory from '../components/PizzaStory';
import Header from '../components/Header';
import Menu from '../components/Menu';
import MenuCategory from '../components/MenuCategory';
import AllergenInformation from '../components/AllergenInformation';
import Footer from '../components/Footer';

const restaurantSchema = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: restaurant.name,
  telephone: restaurant.phones,
  currenciesAccepted: restaurant.currency,
  sameAs: [restaurant.socials.instagram],
  hasMenu: { '@type': 'Menu', name: 'Carta de ' + restaurant.name, inLanguage: restaurant.locale },
  openingHoursSpecification: restaurant.openingHours.map(period => ({ '@type': 'OpeningHoursSpecification', ...period })),
};

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#carta">Saltar a la carta</a>
      <Header />
      <main>
        <PizzaStory />
        <Menu categories={categories} />
        <noscript>
          <style>{'.category-bar,.prep-phases{display:none}.category-layout,.category-layout.has-preparation,.category-layout[data-short] .price-copy{min-height:0}'}</style>
          <div className="desktop-menu-fallback"><div className="container">{categories.slice(1).map(category => <section className="category-panel" key={category.id}><MenuCategory category={category} /></section>)}</div></div>
        </noscript>
        <AllergenInformation />
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantSchema).replace(/</g, '\\u003c') }} />
    </>
  );
}
