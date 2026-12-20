(() => {
  'use strict';
  const scene = document.querySelector('.entrance');
  const dots = [...document.querySelectorAll('.progress i')];
  const keys = [...document.querySelectorAll('.pad button')];
  const submit = document.getElementById('unlock');
  const label = submit.querySelector('span');
  const message = document.getElementById('feedback');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bindings = new AbortController();
  const bytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
  let digits = '';
  let busy = false;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  function paint() {
    dots.forEach((dot, index) => dot.classList.toggle('filled', index < digits.length));
    scene.style.setProperty('--pulse', .22 + digits.length * .068);
    submit.disabled = busy || digits.length !== dots.length;
    for (const key of keys) key.disabled = busy;
  }

  function press(key) {
    if (busy || !key) return;
    scene.classList.remove('error');
    if (key.id === 'erase') digits = digits.slice(0, -1);
    else if (key.id === 'clear') digits = '';
    else if (digits.length < dots.length) digits += key.textContent;
    key.classList.add('pressed');
    setTimeout(() => key.classList.remove('pressed'), 145);
    paint();
    message.textContent = digits.length === dots.length ? 'Ready to enter.' :
      digits.length ? digits.length + ' of 10 digits entered.' : 'You can also use your keyboard.';
  }

  // The passcode is used only as local key material. AES-GCM authenticates
  // the complete document before any of its contents can be displayed.
  async function openEnvelope(number) {
    const [salt, iv, ciphertext] = portfolioEnvelope.map(bytes);
    const material = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(number), 'PBKDF2', false, ['deriveKey']
    );
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 1200000 },
      material, { name: 'AES-GCM', length: 256 }, false, ['decrypt']
    );
    const result = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
    return JSON.parse(new TextDecoder().decode(result));
  }

  function showPortfolio({ html, code }) {
    const page = new DOMParser().parseFromString(html, 'text/html');
    const bootstrap = page.head.querySelector('script').textContent;
    const flight = page.body.querySelector('script[src]').getAttribute('src');
    page.querySelectorAll('script').forEach(script => script.remove());
    bindings.abort();
    document.documentElement.replaceWith(document.adoptNode(page.documentElement));

    function run(source) {
      const script = document.createElement('script');
      script.textContent = source;
      document.body.append(script);
      script.remove();
    }
    run(bootstrap);
    document.getElementById('lock-portfolio').addEventListener('click', () => location.reload());
    window.addEventListener('pageshow', event => {
      if (event.persisted) location.reload();
    });

    const flightScript = document.createElement('script');
    flightScript.src = flight;
    flightScript.onload = flightScript.onerror = async () => {
      run(code);
      await document.fonts.ready;
      // A deep link initially points to a section that only exists after entry.
      const target = document.getElementById(location.hash.slice(1)) || document.body;
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      if (target.matches('section, main')) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    };
    document.body.append(flightScript);
  }

  async function enter() {
    if (busy || digits.length !== dots.length) return;
    busy = true;
    paint();
    scene.classList.add('checking');
    label.textContent = 'Checking…';
    message.textContent = '';
    let content;
    try {
      content = await openEnvelope(digits);
    } catch (error) {
      scene.classList.add('error');
      message.textContent = error.name === 'OperationError'
        ? 'That number didn’t match. Try again.'
        : 'Unable to open the portfolio. Refresh and try again.';
      label.textContent = 'Enter portfolio';
      busy = false;
    } finally {
      digits = '';
      scene.classList.remove('checking');
    }
    if (!content) {
      paint();
      return;
    }
    scene.classList.add('welcomed');
    scene.querySelector('.access-label span').textContent = 'Unlocked';
    label.textContent = 'Welcome in!';
    message.textContent = 'Opening Haari’s portfolio…';
    setTimeout(() => showPortfolio(content), reduced.matches ? 0 : 680);
  }

  for (const key of keys) key.addEventListener('click', () => press(key));
  submit.addEventListener('click', enter);
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Enter' && !submit.disabled) {
      event.preventDefault();
      enter();
      return;
    }
    const key = event.key === 'Backspace' ? document.getElementById('erase') :
      ['Escape', 'Delete'].includes(event.key) ? document.getElementById('clear') :
        keys.find(button => button.hasAttribute('data-digit') && button.textContent === event.key);
    if (key) {
      event.preventDefault();
      if (!event.repeat || event.key === 'Backspace') press(key);
    }
  }, {signal: bindings.signal});
  document.addEventListener('paste', event => {
    if (busy) return;
    const pasted = event.clipboardData.getData('text').replace(/[\s()-]/g, '');
    if (!/^\d{10}$/.test(pasted)) return;
    event.preventDefault();
    scene.classList.remove('error');
    digits = pasted;
    paint();
    message.textContent = 'Ready to enter.';
  }, {signal: bindings.signal});
  paint();
})();
