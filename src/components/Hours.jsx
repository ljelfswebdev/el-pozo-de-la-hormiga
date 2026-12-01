import restaurant from '../data/restaurant.json';

export default function Hours() {
  return (
    <span className="hours">
      {restaurant.openingHours.map(({ opens, closes }) => (
        <span className="hours-period" key={opens}>
          <time dateTime={opens}>{opens}</time><span aria-hidden="true"> – </span><span className="sr-only"> a </span><time dateTime={closes}>{closes}</time>
        </span>
      ))}
    </span>
  );
}
