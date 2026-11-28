const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');
const quote = document.querySelector('#quote');

menu.addEventListener('click', () => {
  const expanded = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!expanded));
});

navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) menu.setAttribute('aria-expanded', 'false');
});

document.querySelectorAll('[data-product]').forEach((link) => {
  link.addEventListener('click', () => {
    quote.elements.product.value = link.dataset.product;
  });
});

if (quote) {
  const requestedProduct = new URLSearchParams(window.location.search).get('product');
  if (requestedProduct && Array.from(quote.elements.product.options).some(
    (option) => option.value === requestedProduct
  )) {
    quote.elements.product.value = requestedProduct;
  }

  quote.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = new FormData(quote);
    const subject = encodeURIComponent('Export inquiry: ' + values.get('product'));
    const buyerDetails = [
      ['Name', 'name'],
      ['Company', 'company'],
      ['Email', 'email'],
      ['Phone', 'phone']
    ].filter(([, field]) => values.get(field))
      .map(([label, field]) => label + ': ' + values.get(field));
    const body = encodeURIComponent([
      'Hello Nexwa Global Trade,',
      '',
      ...buyerDetails,
      'Product: ' + values.get('product'),
      'Destination: ' + values.get('destination'),
      'Order details: ' + values.get('details'),
      '',
      'Please share availability and pricing.'
    ].join('\n'));

    window.location.href = 'mailto:info@nexwaglobaltrade.com?subject=' + subject + '&body=' + body;
  });
}
