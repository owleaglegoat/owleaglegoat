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
  const bytes = text => {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
    const binary = atob(text), result = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) result[i] = binary.charCodeAt(i);
    return result;
  };
  let attempts = 0;
  let cooling = false;
  let digits = '';
  let busy = false;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  function paint() {
    dots.forEach((dot, index) => dot.classList.toggle('filled', index < digits.length));
    scene.style.setProperty('--pulse', .22 + digits.length * .068);
    submit.disabled = busy || cooling || digits.length !== dots.length;
    for (const key of keys) key.disabled = busy || cooling;
  }

  function press(key) {
    if (busy || cooling || !key) return;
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

  async function getPayload() {
    const response = await fetch('./portfolio.bin?v=sunrise', {
      cache: 'no-store', credentials: 'omit', redirect: 'error'
    });
    if (!response.ok) throw new Error('Unavailable');
    return new Uint8Array(await response.arrayBuffer());
  }

  async function openEnvelope(number) {
    const data = await getPayload(number);
    const salt = data.subarray(0, 16), iv = data.subarray(16, 28), ciphertext = data.subarray(28);
    const material = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(number), 'PBKDF2', false, ['deriveKey']
    );
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 1200000 },
      material, { name: 'AES-GCM', length: 256 }, false, ['decrypt']
    );
    const result = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
    const stream = new Blob([result]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).json();
  }

  function lockWhenIdle() {
    const delay = 15 * 60 * 1000;
    const warning = document.createElement('div');
    warning.className = 'idle-notice';
    warning.setAttribute('role', 'status');
    warning.hidden = true;
    document.body.append(warning);
    let end = Date.now() + delay;
    let locked = false;
    let timer;

    function lock() {
      if (locked) return;
      locked = true;
      document.documentElement.replaceChildren();
      location.reload();
    }
    function check() {
      const remaining = end - Date.now();
      if (remaining <= 0) return lock();
      clearTimeout(timer);
      if (remaining > 60000) {
        warning.hidden = true;
        timer = setTimeout(check, remaining - 60000);
      } else {
        warning.hidden = false;
        warning.textContent = 'Locking in one minute. Tap or press a key to stay.';
        timer = setTimeout(check, remaining);
      }
    }
    function active(event) {
      if (!event.isTrusted || document.hidden) return;
      const now = Date.now();
      if (now >= end) return lock();
      if (now + delay - end < 1000) return;
      end = now + delay;
      check();
    }
    document.getElementById('lock-portfolio').addEventListener('click', lock);
    for (const type of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchmove']) {
      window.addEventListener(type, active, { capture: true, passive: true });
    }
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    window.addEventListener('pagehide', () => { document.documentElement.style.visibility = 'hidden'; });
    window.addEventListener('pageshow', event => { if (event.persisted) lock(); });
    check();
  }

  function showPortfolio({ html, code, flight, css, images }) {
    // Resolve artwork before parsing so the browser never requests a public copy.
    for (const [name, base64] of Object.entries(images)) {
      const type = name.endsWith('.svg') ? 'image/svg+xml' : name.endsWith('.png') ? 'image/png' : 'image/webp';
      const url = URL.createObjectURL(new Blob([bytes(base64)], { type }));
      html = html.replaceAll('./assets/' + name, url);
      css = css.replaceAll('./assets/' + name, url);
    }
    const page = new DOMParser().parseFromString(html, 'text/html');
    const bootstrap = page.head.querySelector('script').textContent;
    page.querySelectorAll('script, link[rel="stylesheet"]').forEach(node => node.remove());
    const style = document.createElement('style');
    style.textContent = css;
    page.head.append(style);
    bindings.abort();
    document.documentElement.replaceWith(document.adoptNode(page.documentElement));
    function run(source) {
      const script = document.createElement('script');
      script.textContent = source;
      document.body.append(script);
      script.remove();
    }
    run(bootstrap);
    lockWhenIdle();
    run(flight);
    run(code);
    document.fonts.ready.then(() => {
      const target = document.getElementById(location.hash.slice(1)) || document.body;
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      if (target.matches('section, main')) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    });
  }

  // A usability guard on this device. Enforced limits belong at the server.
  function pauseAttempts(seconds) {
    cooling = true;
    const end = Date.now() + seconds * 1000;
    const tick = () => {
      const left = Math.ceil((end - Date.now()) / 1000);
      if (left > 0) {
        message.textContent = 'Too many attempts. Try again in ' + left + 's.';
        setTimeout(tick, 1000);
      } else {
        cooling = false;
        message.textContent = 'You can try again now.';
        paint();
      }
    };
    tick();
  }

  async function enter() {
    if (busy || cooling || digits.length !== dots.length) return;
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
      if (error.retryAfter) pauseAttempts(error.retryAfter);
      else if (error.name === 'OperationError' && ++attempts % 5 === 0) pauseAttempts(60);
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
    if (busy || cooling) return;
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
