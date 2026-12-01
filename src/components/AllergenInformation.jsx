import { ChevronDown, Wheat } from 'lucide-react';
import allergens from '../data/alergenos.json';

export default function AllergenInformation() {
  return (
    <div className="container">
      <details className="allergens">
        <summary>
          <span className="allergen-title"><Wheat size={22} strokeWidth={1.55} aria-hidden="true" />Información sobre alérgenos</span>
          <ChevronDown className="allergen-chevron" size={20} aria-hidden="true" />
        </summary>
        <div className="allergen-content">
          <p>Si tienes alguna alergia o intolerancia alimentaria, consulta con nuestro personal antes de realizar tu pedido.</p>
          <ul className="allergen-grid grid">
            {allergens.map(allergen => (
              <li key={allergen.id}><svg aria-hidden="true" width="32" height="32"><use href={'/alergenos.svg#' + allergen.id} width="32" height="32" /></svg><span>{allergen.name}</span></li>
            ))}
          </ul>
        </div>
      </details>
    </div>
  );
}
