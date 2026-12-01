import { formatPrice } from '../utils/format';
import { Ant } from './Brand';

function PriceColumns({ category, items, second }) {
  return (
    <table className={'size-table' + (second ? ' second-table' : '')}>
      <caption className="sr-only">{category.name}{second ? ', continuación' : ''}</caption>
      <thead><tr><th scope="col"><span className="sr-only">Producto</span></th>{category.priceColumns.map(column => <th key={column.id} scope="col">{column.name}</th>)}</tr></thead>
      <tbody>{items.map((item, index) => (
        <tr key={item.id} style={{ '--row': Math.min(index, 6) }}>
          <th scope="row"><span className="item-name">{item.name}</span>{item.description && <span className="item-description">{item.description}</span>}</th>
          {category.priceColumns.map(column => {
            const price = item.prices?.[column.id];
            return <td key={column.id}>{price == null ? <><span className="missing-price" aria-hidden="true">—</span><span className="sr-only">No disponible</span></> : formatPrice(price)}</td>;
          })}
        </tr>
      ))}</tbody>
    </table>
  );
}

export default function MenuCategory({ category, singleColumn = false, showHeading = true }) {
  const half = Math.ceil(category.items.length / 2);
  const groups = (singleColumn ? [category.items] : [category.items.slice(0, half), category.items.slice(half)]).filter(group => group.length);
  return (
    <>
      {showHeading && <div className="category-heading flex items-center">
        <h2>{category.name}</h2>
        <span className="heading-line" aria-hidden="true" />
        <span className="item-count">{category.items.length} {category.items.length === 1 ? 'plato' : 'platos'}</span>
        <Ant className="heading-ant" />
      </div>}
      <div className="menu-columns grid items-start">
        {groups.map((items, columnIndex) => (
          category.priceColumns ? <PriceColumns category={category} items={items} second={columnIndex > 0} key={items[0].id} /> :
          <ul className="dish-list" key={items[0].id}>
            {items.map((item, index) => (
              <li key={item.id} className="menu-row" style={{ '--row': Math.min(index, 6) }}>
                <div className="dish-line"><span className="item-name">{item.name}</span><span className="dot-leader" aria-hidden="true" /><span className="item-price">{formatPrice(item.price)}</span></div>
                {item.description && <p className="item-description">{item.description}</p>}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </>
  );
}
