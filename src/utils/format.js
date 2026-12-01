import restaurant from '../data/restaurant.json';

const currency = new Intl.NumberFormat(restaurant.locale, {
  style: 'currency',
  currency: restaurant.currency,
});

export function formatPrice(amount) {
  return currency.format(amount);
}

export function formatPhone(number) {
  return number.replace(/^\+34(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3');
}

export function whatsappUrl(number) {
  return 'https://wa.me/' + number.replace(/\D/g, '');
}
