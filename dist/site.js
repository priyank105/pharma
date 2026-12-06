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
    if (quote) quote.elements.product.value = link.dataset.product;
  });
});

if (quote) {
  const requestedProduct = new URLSearchParams(window.location.search).get('product');
  if (requestedProduct && Array.from(quote.elements.product.options).some(
    (option) => option.value === requestedProduct
  )) {
    quote.elements.product.value = requestedProduct;
  }

  const openEmailDraft = (values) => {
    const subject = encodeURIComponent('Export inquiry: ' + values.get('product'));
    const buyerDetails = [
      ['Name', 'name'],
      ['Company', 'company'],
      ['Email', 'email'],
      ['Phone', 'phone']
    ].filter(([, field]) => values.get(field))
      .map(([label, field]) => label + ': ' + values.get(field));
    const body = encodeURIComponent([
      'Hello AriVeya Global,',
      '',
      ...buyerDetails,
      'Product requirement: ' + values.get('product'),
      'Quantity requirement: ' + values.get('quantity'),
      'Destination country: ' + values.get('destination'),
      'Packaging preference: ' + (values.get('packaging') || 'No preference yet'),
      'Product specifications: ' + (values.get('details') || '-'),
      '',
      'Please share product options, quotation and shipment details.'
    ].join('\n'));
    window.location.href = 'mailto:info@ariveyaglobal.in?subject=' + subject + '&body=' + body;
  };

  // The enquiry is emailed by a Google Apps Script web app (see apps-script/README.md).
  // Without an endpoint the form falls back to opening an email draft.
  const endpoint = (quote.dataset.endpoint || '').trim();
  const status = quote.querySelector('.enquiry-status');
  const submit = quote.querySelector('button[type="submit"]');
  const help = document.querySelector('#quote-help');
  const submitLabel = submit.innerHTML;

  if (endpoint) {
    submit.innerHTML = 'Send enquiry <span aria-hidden="true">↗</span>';
    if (help) help.textContent = 'Your enquiry goes straight to our export team. We will reply by email.';
  }

  const showStatus = (kind, message) => {
    status.className = 'enquiry-status ' + kind;
    status.textContent = message;
    status.hidden = false;
    status.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  quote.addEventListener('submit', async (event) => {
    event.preventDefault();
    const values = new FormData(quote);

    // Spam trap: only bots fill the hidden "website" field. Pretend success, send nothing.
    if (values.get('website')) {
      quote.reset();
      showStatus('success', 'Thank you. Your enquiry has been sent.');
      return;
    }
    values.delete('website');

    if (!endpoint) {
      openEmailDraft(values);
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Sending…';
    status.hidden = true;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new URLSearchParams(values)
      });
      const result = await response.json();
      if (result.ok) {
        quote.reset();
        showStatus('success', 'Thank you. Your enquiry has been sent to the AriVeya export team, and we will reply to ' +
          values.get('email') + ' with product options and a quotation.');
      } else if (result.error === 'too_soon') {
        showStatus('error', 'We have just received an enquiry from this email address. Please wait a minute before sending another.');
      } else if (result.error && result.error.startsWith('missing:')) {
        showStatus('error', 'Please fill in all required fields and try again.');
      } else {
        throw new Error(result.error || 'send failed');
      }
    } catch (error) {
      showStatus('error', 'Sorry, we could not send your enquiry automatically. An email draft with your details is opening instead, or write to info@ariveyaglobal.in.');
      openEmailDraft(values);
    } finally {
      submit.disabled = false;
      submit.innerHTML = endpoint ? 'Send enquiry <span aria-hidden="true">↗</span>' : submitLabel;
    }
  });
}

// Back to top: fixed button, shown after scrolling 300px; scrolls smoothly to the top.
const toTop = document.querySelector('.to-top');
if (toTop) {
  const updateToTop = () => toTop.classList.toggle('show', window.scrollY > 300);
  window.addEventListener('scroll', updateToTop, { passive: true });
  updateToTop();
  toTop.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
