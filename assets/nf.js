(() => {
  const panel = document.querySelector('.panel');
  const links = panel.querySelectorAll('.switch a');
  function renderMode() {
    const active = location.hash === '#tv-netflix' ? links[1] : links[0];
    for (const link of links) {
      if (link === active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
      document.getElementById(link.hash.slice(1)).hidden = link !== active;
    }
    panel.dataset.ready = '';
  }
  links.forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.replaceState(null, '', link.hash);
    renderMode();
  }));
  window.addEventListener('hashchange', renderMode);
  renderMode();

  const shades = ['#35102c','#192a24','#312006','#151a3c','#07313c','#341212','#2d410f','#412009','#20162d'];
  const bulbs = ['#ffcf10','#ee1029','#00bfce','#cbeb00'];
  const posters = document.querySelector('.posters');
  const lights = document.querySelector('.lights');
  const snow = document.querySelector('.snow');
  function add(parent) {
    const item = document.createElement('i');
    parent.append(item);
    return item.style;
  }
  function decorate() {
    const n = Math.max(1, Math.floor((posters.offsetWidth+12)/128));
    posters.replaceChildren();
    for (let i=0;i<n*5;i++) {
      const row = Math.floor(i/n);
      add(posters).setProperty('--color',shades[(i*5+row*row+row)%shades.length]);
    }
    lights.replaceChildren();
    for (let i=0;i<Math.round(lights.offsetWidth/38);i++) {
      const style = add(lights);
      style.color = bulbs[i%bulbs.length];
      style.animationDelay = -(i*1.83%5.4)+'s';
      style.transform = 'translateY('+(i%2 ? 8 : 2)+'px) rotate('+Math.round(16*Math.sin(i*2))+'deg)';
    }
  }
  decorate();
  let width = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    decorate();
  });
  for (let i=0;i<32;i++) {
    const style = add(snow);
    style.left = (i*57.3%102)+'%';
    style.width = style.height = (3+i%5)+'px';
    style.animationDuration = (7+i%6)+'s';
    style.animationDelay = -(i*1.79%10)+'s';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) style.top = (i*23%97)+'%';
  }
})();
