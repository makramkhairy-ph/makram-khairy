/* Draws the packages pages from packages-2026.json / packages-2027.json.
   Every price, name, inclusion and term comes from the JSON file, so the
   whole page can be edited from Pages CMS. */
(function () {
  var main = document.querySelector('main[data-packages]');
  if (!main) return;

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function priceLine(cls, label, value) {
    var key = cls === 'pr' ? '<span>' + esc(label) + '</span>' : '<span class="k">' + esc(label) + '</span>';
    return '<div class="' + cls + '">' + key + '<span class="v">' + esc(value) + '<small>EGP</small></span></div>';
  }

  function linesHTML(card, cls) {
    var out = '';
    (card.lines || []).forEach(function (item) {
      if (!item) return;
      if (item.kind === 'note' || (item.text && !item.label)) {
        out += '<p class="cap">' + esc(item.text) + '</p>';
      } else {
        out += priceLine(cls, item.label, item.price);
      }
    });
    return out;
  }

  function cardHTML(card) {
    var out = '';
    if (card.title) out += '<h3>' + esc(card.title) + '</h3>';
    if (card.tag) out += '<p class="tag">' + esc(card.tag) + '</p>';
    if (card.includes && card.includes.length) {
      out += '<ul class="inc">' + card.includes.map(function (item) {
        return '<li>' + esc(item) + '</li>';
      }).join('') + '</ul>';
    }
    if (card.price) out += '<p class="price">' + esc(card.price) + '<small>EGP</small></p>';
    out += linesHTML(card, 'pr');
    return '<article class="pkg">' + out + '</article>';
  }

  function boxHTML(card) {
    var out = '';
    if (card.title) out += '<h3>' + esc(card.title) + '</h3>';
    out += linesHTML(card, 'pkg-line');
    return '<div class="pkg-card">' + out + '</div>';
  }

  function termsHTML(list) {
    return '<ul class="terms">' + (list || []).map(function (item) {
      return '<li>' + esc(item) + '</li>';
    }).join('') + '</ul>';
  }

  function sectionHTML(section, separators) {
    var cls = 'pkg-section' + (separators ? ' pkg-block' : '');
    var layout = section.layout || 'grid';
    var heading = '<h2>' + esc(section.heading) + '</h2>';
    var cards = section.cards || [];

    if (layout === 'cards') {
      return '<section class="' + cls + '">' + heading +
        '<div class="pkg-cols">' + cards.map(boxHTML).join('') + '</div></section>';
    }
    if (layout === 'split') {
      return '<div class="pkg-cols">' +
        '<section class="pkg-section">' + heading + cards.map(boxHTML).join('') + '</section>' +
        '<section class="pkg-section"><h2>' + esc(section.termsHeading || 'Terms & conditions') + '</h2>' +
        termsHTML(section.terms) + '</section></div>';
    }
    if (layout === 'plain') {
      return '<section class="' + cls + '">' + heading + termsHTML(section.terms) + '</section>';
    }
    return '<section class="' + cls + '">' + heading +
      '<div class="pkg-grid">' + cards.map(cardHTML).join('') + '</div>' +
      (section.promo ? boxHTML(section.promo) : '') +
      (section.fineprint ? '<p class="fineprint">' + esc(section.fineprint) + '</p>' : '') +
      '</section>';
  }

  function contactHTML(contact) {
    if (!contact) return '';
    var phones = (contact.phones || []).map(function (phone) {
      var digits = String(phone).replace(/\s/g, '');
      var href = digits.charAt(0) === '0' ? '+20' + digits.slice(1) : digits;
      return '<a href="tel:' + esc(href) + '">' + esc(phone) + '</a>';
    });
    var text = esc(contact.line || 'For booking, call');
    if (phones.length) text += ' ' + phones.join(' or ');
    if (contact.tail) text += esc(contact.tail);
    var buttons = (contact.buttons || []).map(function (button) {
      return '<a class="act' + (button.primary ? ' primary' : '') + '" href="' + esc(button.href) + '">' +
        esc(button.label) + '</a>';
    }).join('');
    return '<section class="contact"><p>' + text + '</p><div class="acts">' + buttons + '</div></section>';
  }

  function headerHTML(data) {
    return '<header class="pkg-head">' +
      '<p class="pkg-brand">' + esc(data.brand) + '</p>' +
      '<h1 class="pkg-title">' + esc(data.title) + '</h1>' +
      '<p class="pkg-script">' + esc(data.script) + '</p>' +
      '<p><span class="pkg-year">' + esc(data.year) + '</span></p>' +
      '</header>';
  }

  function draw(data) {
    var separators = data.separators === true;
    var html = headerHTML(data);
    (data.sections || []).forEach(function (section) {
      html += sectionHTML(section, separators);
    });
    html += contactHTML(data.contact);
    if (data.footer) html += '<footer>' + esc(data.footer) + '</footer>';
    main.innerHTML = html;
    main.hidden = false;
  }

  fetch(main.getAttribute('data-packages'))
    .then(function (response) {
      if (!response.ok) throw new Error('load failed');
      return response.json();
    })
    .then(draw)
    .catch(function () {
      main.innerHTML = '<p class="note">The packages could not load. Please refresh the page.</p>';
      main.hidden = false;
    });
})();
