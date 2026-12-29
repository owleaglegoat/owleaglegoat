// Reuse the résumé's dates, roles, logos and expanded descriptions in the trail.
(() => {
  const section = document.getElementById('experience');
  const trail = document.getElementById('career-trail');
  const list = document.getElementById('career-timeline');
  const views = section.querySelector('.career-views');
  const stops = trail.querySelector('.trail-stops');
  const story = trail.querySelector('.trail-story');
  const details = document.getElementById('trail-detail');
  const [expand, project] = trail.querySelectorAll('.trail-actions button');
  const [previous, next] = trail.querySelectorAll('.trail-arrows button');
  const scene = trail.querySelector('.trail-scene');
  const positions = {
    beyond: {
      x:12, y:65, label:'Beyond IT',
      summary:'I started a VR and AR consultancy and took each project from the first 3D prototype to a working system for the client.',
      results:[['7','Client projects'],['US$10K','Revenue']]
    },
    utp: {
      x:34, y:43, label:'UTP',
      summary:'I built models for industrial maintenance and computational chemistry, and helped research teams deliver generative AI pipelines faster.',
      results:[['6+','Applied AI projects'],['75%','Faster pipeline delivery']],
      preview:'vr-llm-npcs', action:'Preview VR paper'
    },
    dell: {
      x:56, y:61, label:'Dell',
      summary:'I built a web tool that automated network troubleshooting for Dell’s global operations team.',
      results:[['60%','Less time diagnosing issues'],['50+','Engineers supported']]
    },
    lenovo: {
      x:79, y:39, label:'Lenovo',
      summary:'I earned a promotion in 11 months and now lead the six-person AI Workbench team. We cut data onboarding from seven days to half a day.',
      results:[['$400K+','New contract value'],['2','Patents']],
      preview:'ludp-dice', action:'Try the DICE demo'
    }
  };
  const roles = Array.from(list.children, entry => {
    const key = entry.dataset.employer;
    const start = entry.querySelector('time').dateTime;
    return {entry, start, ...positions[key]};
  }).sort((a,b) => a.start.localeCompare(b.start));
  let selected = roles.findIndex(role => role.entry.classList.contains('career-entry--current'));
  // Keep the full list available if a future role hasn't been mapped yet.
  if(selected < 0 || roles.some(role => !role.results))return;
  const buttons = roles.map(({entry, label, x, y}, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'trail-stop';
    button.style.left = x + '%';
    button.style.top = y + '%';
    button.setAttribute('aria-label', entry.querySelector('.career-company').textContent
      + ' · ' + entry.querySelector('.career-period').textContent);
    const logo = entry.querySelector('.career-brand').cloneNode(true);
    if(logo.classList.contains('career-brand--initials'))logo.textContent = label;
    const stamp = document.createElement('span');
    stamp.className = 'trail-year';
    stamp.textContent = entry.querySelector('.career-period time').textContent;
    button.append(logo, stamp);
    button.onclick = () => select(index);
    stops.append(button);
    return button;
  });

  function showDetails(open) {
    details.hidden = !open;
    expand.setAttribute('aria-expanded', String(open));
  }
  function select(index) {
    const first = !story.querySelector('h3').textContent;
    if(!first && selected === index)return;
    selected = index;
    const {entry, x, summary, results, action, preview} = roles[index];
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
    // Clip in the SVG's 1000-unit coordinate system, independent of aspect ratio.
    scene.style.setProperty('--end', (x * 10) + 'px');
    trail.querySelector('.trail-arrows span').textContent =
      String(index + 1).padStart(2,'0') + ' / ' + String(roles.length).padStart(2,'0');
    const period = entry.querySelector('.career-period');
    story.querySelector('.trail-when').textContent = period.textContent;
    story.classList.toggle('is-current', entry.classList.contains('career-entry--current'));
    story.querySelector('h3').textContent = entry.querySelector('.career-company').textContent;
    story.querySelector('.trail-role').textContent = entry.querySelector('.career-role').textContent;
    story.querySelector('.trail-summary').textContent = summary;
    story.querySelector('.trail-results').replaceChildren(...results.map(([value,label]) => {
      const pair = document.createElement('div');
      const term = document.createElement('dt');
      const figure = document.createElement('dd');
      term.textContent = label;
      figure.textContent = value;
      pair.append(term,figure);
      return pair;
    }));
    showDetails(false);
    details.replaceChildren(entry.querySelector('.career-detail').cloneNode(true));
    project.hidden = !preview;
    project.querySelector('span').textContent = action || '';
    if(!first && document.documentElement.dataset.motion === 'running' && story.animate){
      story.animate([{opacity:.45,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
        {duration:330, easing:'cubic-bezier(.16,1,.3,1)'});
    }
  }
  function step(direction) {
    select((selected + direction + roles.length) % roles.length);
  }
  previous.onclick = () => step(-1);
  next.onclick = () => step(1);
  stops.addEventListener('keydown', event => {
    const index = buttons.indexOf(event.target);
    if(index < 0)return;
    const n = roles.length;
    const target = {ArrowLeft:(index+n-1)%n, ArrowRight:(index+1)%n, Home:0, End:n-1}[event.key];
    if(!Number.isInteger(target))return;
    event.preventDefault();
    select(target);
    buttons[target].focus({preventScroll:true});
  });
  // Touch swipes only on the panorama. Normal vertical scrolling remains native.
  let from;
  scene.addEventListener('touchstart', event => {
    from = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  scene.addEventListener('touchend', event => {
    if(!from)return;
    const {clientX,clientY} = event.changedTouches[0];
    const dx = clientX - from.clientX;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(clientY-from.clientY)*1.6)step(dx<0?1:-1);
    from = null;
  }, {passive:true});
  expand.onclick = () => {
    const opening = details.hidden;
    showDetails(opening);
    if(opening){
      const box = details.getBoundingClientRect();
      if(box.top + Math.min(250,box.height) > innerHeight){
        story.scrollIntoView({block:'start'});
      }
    } else if(scene.getBoundingClientRect().top < 0){
      section.scrollIntoView({block:'start'});
    }
  };
  project.onclick = () => {
    const trigger = document.querySelector('[data-preview="' + roles[selected].preview + '"]');
    if(trigger && !trigger.hidden)trigger.click();
    else location.hash = 'projects';
  };
  function setLayout(mode) {
    const showTrail = mode === 'trail';
    trail.hidden = !showTrail;
    list.hidden = showTrail;
    document.getElementById('career-toggle').hidden = showTrail;
    for(const view of views.children)view.setAttribute('aria-pressed', String(view.dataset.view === mode));
  }
  for(const view of views.children)view.onclick = () => setLayout(view.dataset.view);
  section.addEventListener('show-career', event => {
    const index = roles.findIndex(role => role.entry.dataset.employer === event.detail);
    if(index < 0)return;
    setLayout('trail');
    select(index);
    showDetails(false);
  });
  document.querySelector('.trail-door').addEventListener('click', () => setLayout('trail'));
  select(selected);
  setLayout('trail');
  views.hidden = false;
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry]) => {
      scene.classList.toggle('is-away', !entry.isIntersecting);
    }).observe(scene);
  }
})();
