/* Front-on flight. The bird's eyes are the camera target, and one world unit
   is the width of the portrait. Positive Z goes away from the viewer. */
(function () {
  'use strict';

  const root = document.documentElement;
  const hero = document.getElementById('home');
  const canvas = document.getElementById('flight-sky');
  const stage = document.getElementById('flight-stage');
  const bird = document.getElementById('flying-bird');
  const owl = bird.querySelector('.owl');
  const eagle = bird.querySelector('.eagle');
  const isDay = () => root.dataset.theme === 'light';
  const orb = document.getElementById('about-orb');
  const replay = document.getElementById('replay-flight');
  const motion = document.getElementById('motion-toggle');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const sky = canvas.getContext('2d');
  // Fade the wings as a single layer so overlapping feathers stay opaque.
  const wings = document.createElement('canvas');
  wings.className = 'flight-sky';
  wings.setAttribute('aria-hidden', 'true');
  canvas.after(wings);
  const ctx = wings.getContext('2d');
  const tau = 2 * Math.PI;
  const duration = 4080;
  let side, centerX, centerY, width, height;
  let visible = !root.classList.contains('guide-open');
  let pendingFlight = false;
  let elapsed = null;
  let lastFrame = null;
  let frame = 0;
  let lastPaint = 0;
  let skyTime = 0;
  let paused = root.dataset.motion === 'paused';
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const mix = (a, b, t) => a + (b - a) * t;
  const dust = Array.from({ length: 320 }, () => ({
    angle: Math.random() * tau,
    radius: Math.random(),
    size: 0.4 + Math.random() ** 3 * 1.55,
    speed: 0.4 + Math.random(),
    warm: Math.random() < 0.78
  }));

  function resize() {
    const box = stage.getBoundingClientRect();
    const bounds = hero.getBoundingClientRect();
    if(!box.width||!bounds.height)return;
    side = box.width;
    width = bounds.width;
    height = bounds.height;
    centerX = box.left - bounds.left + side * 0.5;
    centerY = box.top - bounds.top + side * 0.26;
    const density = Math.min(devicePixelRatio || 1, 1.6, Math.sqrt(2200000 / (width * height)));
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    sky?.setTransform(density, 0, 0, density, 0, 0);
    if (elapsed !== null) prepareWings();
    if (paused) paintSky(skyTime, 1);
  }

  function prepareWings() {
    wings.width = canvas.width;
    wings.height = canvas.height;
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  }

  function flare(x, y, radius, intensity) {
    const light = sky.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, 'rgba(248,242,255,' + intensity + ')');
    light.addColorStop(0.16, 'rgba(213,159,255,' + intensity * 0.6 + ')');
    light.addColorStop(1, 'rgba(128,58,255,0)');
    sky.fillStyle = light;
    sky.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  // Fold two curtains over the mountain tops. The gradients stay attached
  // to each fold, so even a still frame keeps the fine vertical rays.
  function northernLights(time) {
    const base = height - Math.min(width * .12, height * .21);
    const step = Math.max(2, Math.ceil(width / 560));
    sky.save();
    sky.globalCompositeOperation = 'screen';
    for (let layer = 0; layer < 2; layer++) {
      const h = height * (layer ? .51 : .68);
      const light = sky.createLinearGradient(0, -h, 0, h * .08);
      light.addColorStop(0, '#6438ff00');
      light.addColorStop(.53, layer ? '#5854f142' : '#d042ff4a');
      light.addColorStop(.83, layer ? '#26efe188' : '#7798ff8f');
      light.addColorStop(.92, layer ? '#5ceadaae' : '#9278ffc2');
      light.addColorStop(1, '#63e9ff00');
      sky.fillStyle = light;
      for (let x = 0; x < width; x += step) {
        const u = x / width;
        const wave = u * 6.6 - time * .26 + layer * 1.8;
        const fold = Math.sin(wave + .65 * Math.cos(2.1 * wave + time * .19));
        const ripple = Math.cos(u * 32 + time * .32 + layer);
        const y = base - height * (.17 + .115 * fold + .026 * ripple + layer * .042);
        sky.globalAlpha = (.43 + .12 * Math.sin(x * .057 + time) + .045 * Math.cos(x * 1.84)) *
          ease((u-.05)*3) * (.67 + .33 * Math.sin(12*u-layer+time*.38));
        sky.translate(x,y);
        sky.fillRect(0,-h,step,1.08*h);
        sky.translate(-x,-y);
      }
    }
    sky.restore();
  }

  function drawAurora(time) {
    if (!isDay()) return northernLights(time);
    const colors = ['255,185,97', '245,203,113'];
    const baseline = centerY + side * 0.21;
    for (let band = 0; band < 2; band++) {
      const y = baseline + band * 0.12 * side;
      const gradient = sky.createLinearGradient(0, y - side * 0.7, 0, y + side * 0.12);
      gradient.addColorStop(0, 'rgba(' + colors[band] + ',0)');
      gradient.addColorStop(0.74, 'rgba(' + colors[band] + ',0.08)');
      gradient.addColorStop(1, 'rgba(' + colors[band] + ',0)');
      sky.fillStyle = gradient;
      sky.beginPath();
      sky.moveTo(0, 0);
      for (let x = 0; x <= width + 20; x += 20) {
        sky.lineTo(x, y + Math.sin(x * 0.007 - time * 0.65 + band * 3) * side * 0.12);
      }
      sky.lineTo(width, 0);
      sky.fill();
    }
  }

  // Each meteor brightens briefly and leaves a narrowing tail in the night sky.
  function shootingStar(t, from, to, level) {
    if (t >= 1) return;
    const x = width * mix(from, to, t);
    const y = centerY + side * (level + t * 0.31);
    const dx = width * (from - to) * 0.38;
    const dy = -side * 0.31 * 0.38;
    sky.save();
    sky.translate(x, y);
    sky.globalAlpha = Math.sin(Math.PI * t);
    const light = sky.createLinearGradient(0, 0, dx, dy);
    light.addColorStop(0, '#fff');
    light.addColorStop(0.23, '#d9dcffb3');
    light.addColorStop(1, '#9688ff00');
    sky.fillStyle = light;
    sky.beginPath();
    sky.moveTo(0, -1.2);
    sky.lineTo(dx, dy);
    sky.lineTo(0, 1.2);
    sky.fill();
    flare(0, 0, 16, 1);
    sky.restore();
  }

  function paintSky(time, progress, x = 0, y = 0) {
    if (!sky || !width || !height || !side) return;
    sky.clearRect(0, 0, width, height);
    const light = isDay();
    const seconds = time / 1000;
    const small = width <= 800;
    drawAurora(seconds);
    if (!light && !paused) {
      shootingStar(((seconds + 5.6) % 7.4) / 1.35, 1.01, small ? 0.55 : 0.82, -0.33);
      shootingStar(((seconds + 6.1) % 11.2) / 1.65, small ? 0.48 : 0.67, small ? -0.04 : 0.42, -0.31);
    }
    sky.save();
    sky.translate(centerX + x, centerY + y);
    const rush = Math.sin(Math.PI * ease((progress - 0.25) / 0.68));
    const pulse = ease((progress - 0.75) / 0.15) * (1 - ease((progress - 0.9) / 0.1));
    flare(0, 0.04 * side, side * 0.64, 0.12 + 0.34 * rush);
    const count = width < 800 ? 190 : dust.length;
    sky.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const p = dust[i];
      const r = (p.radius + seconds * 0.027 * p.speed + ease(progress / 0.91) * p.speed) % 1;
      const d = (0.055 + r * 0.93) * side;
      const x = Math.cos(p.angle) * d * 1.26 + 13 * Math.sin(seconds * 0.92 + p.angle);
      const y = Math.sin(p.angle) * d * 0.78 + side * 0.065 + 8 * Math.cos(seconds * p.speed);
      const size = p.size * (width < 800 ? 0.8 : 1);
      const twinkle = 0.55 + 0.44 * Math.sin(seconds * 2.3 * p.speed + p.angle * 4);
      sky.globalAlpha = twinkle * ease(r * 5) * (1 - ease((r - 0.7) / 0.3));
      sky.strokeStyle = light ? (p.warm ? '#fff' : '#f5b059') : p.warm ? '#e3c4ff' : '#b2d9ff';
      sky.lineWidth = size * (light ? 1.4 : 1);
      sky.beginPath();
      const tail = rush * 0.067 * p.speed;
      sky.moveTo(x, y);
      sky.lineTo(x + x * tail + size * 0.45, y + y * tail + size * 0.45);
      sky.stroke();
      if (size > 1.25) flare(x, y, 4.5, 0.65);
    }
    sky.globalAlpha = 1;
    if (pulse) flare(0, 0.19 * side, 0.52 * side, pulse * 0.92);
    sky.restore();
  }

  // One tapered flight feather, with a bright edge and a curved central shaft.
  function feather(base, tip, width, tone, bend = 0.18) {
    const dx = tip[0] - base[0], dy = tip[1] - base[1];
    const length = Math.hypot(dx, dy);
    ctx.save();
    ctx.translate(base[0], base[1]);
    ctx.rotate(Math.atan2(dy, dx));
    const curve = width * bend;
    const fill = ctx.createLinearGradient(0, -width, 0, width);
    const day = isDay();
    fill.addColorStop(0, day ? '#ffda94' : '#faf3ff');
    fill.addColorStop(0.25, day ? '#a76635' : '#efeafc');
    fill.addColorStop(0.58, day ? '#5c3321' : '#c1b6e2');
    fill.addColorStop(1, day ? '#281914' : '#645295');
    ctx.fillStyle = fill;
    ctx.strokeStyle = tone;
    ctx.lineWidth = Math.min(0.82, 0.32 + width * 0.017);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(length * 0.26, -width, length * 0.68, -width + curve, length, 0);
    ctx.bezierCurveTo(length * 0.77, width + curve, length * 0.52, width + curve, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth *= 0.6;
    ctx.beginPath();
    ctx.moveTo(length * 0.12, 0);
    ctx.quadraticCurveTo(length * 0.64, curve, length * 0.95, 0);
    ctx.stroke();
    ctx.restore();
  }

  function drawBird(scale, x, y, bank, phase, t) {
    // During braking the elbows close first, then the tips sweep back into
    // depth. The chest and head stay aligned as the wings tuck behind them.
    const fold = ease((t - 0.59) / 0.27);
    const tuck = ease((t - 0.65) / 0.24);
    const brake = ease((t - 0.43) / 0.19);
    const distance = 1.65 / scale;
    const project = ([x, y, z]) => {
      const lens = side * 1.65 / (distance + z);
      return [x * lens, y * lens];
    };
    const unit = side * scale;
    const [edge, shaft, soft] = isDay()
      ? ['#ffe3a7b3', '#e0ae7c80', '#ce916d8c']
      : ['#fcf4ffa1', '#bbbdff80', '#ccb1fc8c'];
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(centerX + x, centerY + y);
    ctx.rotate(bank);
    wings.style.opacity = 1 - ease((t - 0.76) / 0.13);

    // Foreshortened tail and breast behind the shoulders.
    for (let i = -5; i <= 5; i++) {
      feather(project([0, 0.36, 1]), project([i * 0.163, 1.42 - i * i * 0.014, 2.6]),
        unit * 0.115, i % 2 ? soft : shaft);
    }

    for (const direction of [-1, 1]) {
      ctx.save();
      ctx.scale(direction, 1);
      // The elbow leads the stroke. The wrist follows, folding rearward on
      // recovery, while the long outer primaries lag and fan independently.
      const stroke = 1 - 0.52 * ease((t - 0.28) / 0.13);
      const upper = mix(0.15 + Math.cos(phase) * 0.54 * stroke, 0.35, brake) - fold * 0.94;
      const fore = mix(0.08 + Math.cos(phase - 0.55) * 0.64 * stroke, 0.12, brake) - tuck * 0.58;
      const sweep = mix(0.26 + 0.24 * Math.sin(phase - 0.65), 0.27, brake);
      const extend = ([x, y, z], len, angle, back) => [
        x + len * Math.cos(angle) * Math.cos(back),
        y - len * Math.sin(angle),
        z + len * Math.cos(angle) * Math.sin(back)
      ];
      const shoulder = [0.2, 0.13, 0.34];
      const elbow = extend(shoulder, 0.95, upper, mix(sweep + 0.17, 1.42, fold));
      const wrist = extend(elbow, 1.04, fore, mix(-0.24, 1.56, fold));
      const finger = extend(wrist, 0.57, fore - 0.1, mix(sweep, 1.68, tuck));
      const between = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
      const bone = f => f < 0.5 ? between(shoulder, elbow, f * 2) : between(elbow, wrist, f * 2 - 1);
      const tipAngle = mix(0.09 + Math.cos(phase - 1.08) * 0.64 * stroke, 0.08, brake) - tuck * 0.58;
      for (let i = 0; i < 10; i++) {
        const f = i / 9;
        const base = between(finger, wrist, f);
        const tip = extend(base, isDay() ? 1.62 - 0.54 * f + 0.21 * Math.sin(tau * f) : 1.21 + 0.25 * Math.sin(Math.PI * f),
          tipAngle + 0.33 - f * 1.35, mix(sweep + f * 0.47, 1.64, tuck));
        feather(project(wrist), project(tip), (0.14 - tuck * 0.07) * unit, i % 3 ? shaft : edge, -0.32);
      }

      // Secondaries span the forearm. Overlapping rows of smaller coverts
      // smooth the joint between the long feathers and the leading edge.
      for (let row = 0; row < 4; row++) {
        const count = 13 + row * 3;
        const span = [1.1, 0.78, 0.53, 0.34][row];
        for (let i = count; i >= 0; i--) {
          const f = i / count;
          const base = bone(f);
          const angle = mix(-1.42 + upper * 0.7, tipAngle - 0.9, f);
          const tip = extend(base, span * (0.74 + Math.sin(f * 2.6) * 0.34 + 0.035 * Math.cos(i * 7.9)) * (1 - 0.5 * fold),
            angle, mix(0.85 - f * 0.37, 1.45, fold));
          feather(project(base), project(tip), unit * (0.154 - row * 0.018) * (1 - 0.5 * fold),
            row === 0 ? shaft : row === 3 || i % 4 === 0 ? edge : soft);
        }
      }
      for (let i = 0; i < 2; i++) {
        const a = i === 0 ? shoulder : elbow;
        const b = i === 0 ? elbow : finger;
        feather(project(a), project(b), unit * 0.08 * (1 - 0.58 * fold), edge, -0.4);
      }
      ctx.restore();
    }
    for (let row = 0; row < 3; row++) {
      for (let i = -4; i <= 4; i++) {
        feather(project([0, 0.02, 0.45]), project([0.117 * i, 1.04 - row * 0.17 - 0.019 * i * i, 1.2]),
          unit * 0.136, row % 2 ? soft : isDay() ? '#764f39' : '#9778d3');
      }
    }
    ctx.restore();
  }

  function land() {
    elapsed = null;
    bird.style.transform = '';
    wings.width = wings.height = 0;
    stage.classList.remove('in-flight', 'orb-ready', 'awaiting-flight');
    stage.style.removeProperty('--label');
  }

  function fly(t, now) {
    // Rise from the far slope, bank across the sky and glide toward the lens.
    // Ease the forward velocity to zero before settling into the portrait.
    const approach = t < 0.74 ? t / 0.83 : 1 - Math.max(0, 0.92 - t) ** 2 / (0.36 * 0.83);
    const scale = 0.04 + 0.98 * mix(approach, approach ** 3, 0.84) - 0.02 * ease((t - 0.92) / 0.08);
    const phase = t * tau * (isDay() ? 5.55 : 4.1) - 0.45;
    const glide = 1 - ease((t - 0.46) / 0.37);
    const bank = Math.sin(t * tau * 1.4 - 0.5) * 0.15 * glide;
    const x = side * (0.235 * (1 - ease(t / 0.47)) - 0.04 * Math.sin(Math.PI * t) * glide);
    const climb = Math.min(side * 0.55, (height - centerY) * 0.59);
    const y = climb * (1 - ease(t / 0.48)) + side * (
      0.018 * Math.sin(phase - 0.7) * glide + 0.063 * Math.sin(t * tau * 1.65) * glide -
      0.036 * Math.sin(Math.PI * clamp((t - 0.66) / 0.32))
    );
    paintSky(now, t, x, y);
    if (t < 0.89) drawBird(scale, x, y, bank, phase, t);
    else wings.style.opacity = 0;
    stage.classList.toggle('orb-ready', t >= 0.88);
    stage.style.setProperty('--label', ease((t - 0.76) / 0.13));
    bird.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + bank * 0.35 + 'rad) scale(' + scale + ')';
  }

  function tick(now) {
    frame = 0;
    if (paused || !visible || document.hidden || hero.classList.contains('flight-behind')) return;
    // Let the idle embers drift at a lower frame rate than the entrance.
    if (elapsed !== null || now - lastPaint > 40) {
      lastPaint = now;
      const delta = lastFrame === null ? 0 : now - lastFrame;
      skyTime += delta;
      if (elapsed !== null) elapsed += delta;
      lastFrame = now;
      const progress = elapsed === null ? 1 : clamp(elapsed / duration);
      if (progress < 1) fly(progress, skyTime);
      else {
        if (elapsed !== null) land();
        paintSky(skyTime, 1);
      }
    }
    frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (!frame && visible && !paused && !document.hidden) frame = requestAnimationFrame(tick);
  }
  document.addEventListener('career-flight', event => {
    hero.classList.toggle('flight-behind', event.detail);
    lastFrame = null;
    if (!event.detail) wake();
  });

  function start() {
    if (paused || !sky || !ctx) return;
    pendingFlight = false;
    prepareWings();
    elapsed = 0;
    lastFrame = null;
    stage.classList.remove('awaiting-flight');
    stage.classList.add('in-flight');
    fly(0, skyTime);
    wake();
  }

  function syncControls() {
    root.dataset.motion = paused ? 'paused' : 'running';
    motion.setAttribute('aria-pressed', String(paused));
    motion.title = paused ? 'Play animation' : 'Pause animation';
    motion.setAttribute('aria-label', motion.title);
    replay.hidden = !sky || !ctx;
    replay.querySelector('span').textContent = (paused ? 'Play ' : 'Replay ') + (isDay() ? 'eagle' : 'owl') + ' flight';
  }

  function setPaused(value) {
    paused = value;
    lastFrame = null;
    syncControls();
    if (paused) {
      pendingFlight = false;
      land();
      paintSky(skyTime, 1);
    } else wake();
    try { localStorage.setItem('portfolio-motion', root.dataset.motion); } catch {}
  }

  motion.addEventListener('click', () => {
    setPaused(!paused);
    if (!paused) enterScene();
  });
  replay.addEventListener('click', () => {
    if (paused) setPaused(false);
    const rect = stage.getBoundingClientRect();
    if (rect.top < 65 || rect.bottom > innerHeight) {
      stage.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    enterScene();
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      paused = true;
      pendingFlight = false;
      land();
      syncControls();
      paintSky(skyTime, 1);
    }
  });
  orb.addEventListener('focus', () => {
    if (elapsed !== null || pendingFlight) {
      pendingFlight = false;
      land();
      paintSky(skyTime, 1);
    }
  });
  document.addEventListener('visibilitychange', () => {
    lastFrame = null;
    wake();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      hero.classList.toggle('scene-offscreen', !entry.isIntersecting);
    }).observe(hero);
    new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      visible = entry.isIntersecting;
      if (!visible) {
        lastFrame = null;
        if (elapsed !== null) pendingFlight = true;
        land();
        stage.classList.toggle('awaiting-flight', pendingFlight && !paused);
      } else if (pendingFlight && entry.intersectionRatio >= 0.45) {
        enterScene();
      }
      wake();
    }, { threshold: [0, 0.45] }).observe(stage);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  observer.observe(hero);
  resize();
  syncControls();

  function enterScene() {
    // Portraits may finish loading before the guide has revealed the hero.
    if (root.classList.contains('guide-open')) return;
    if (!side) resize();
    if (!side) return;
    const portrait = isDay() ? eagle : owl;
    const missing = portrait.complete && !portrait.naturalWidth;
    stage.classList.toggle('art-unavailable', missing);
    syncControls();
    land();
    paintSky(skyTime, 1);
    // Changing themes while reading a project should save the flight for
    // the next time the visitor can see the bird.
    const bounds = stage.getBoundingClientRect();
    pendingFlight = !paused && !missing && !!sky && !!ctx;
    stage.classList.toggle('awaiting-flight', pendingFlight);
    if (!pendingFlight || !visible || bounds.bottom < side * 0.45 || bounds.top > innerHeight - side * 0.45) return;
    if (portrait.complete) start();
  }

  // Never flash the close-up before the artwork arrives over the network.
  for (const portrait of [owl, eagle]) {
    portrait.addEventListener('load', () => {
      if (pendingFlight && portrait === (isDay() ? eagle : owl)) enterScene();
    });
    portrait.addEventListener('error', () => {
      if (portrait === (isDay() ? eagle : owl)) enterScene();
    });
  }
  document.addEventListener('themechange', enterScene);
  document.addEventListener('portfolio-enter',()=>{
    resize();
    if(['#top','#home'].includes(location.hash))enterScene();
    else pendingFlight=!paused;
  });
  if (!root.classList.contains('guide-open') && ['', '#top', '#home'].includes(location.hash) && window.scrollY < 10) enterScene();
  else pendingFlight = !paused && !root.classList.contains('guide-open');
  wake();
})();
