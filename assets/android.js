(() => {
  'use strict';
  if (/Android/i.test(navigator.userAgentData?.platform || navigator.userAgent)) {
    document.body.classList.add('is-android');
  }
  const menu = document.querySelector('.menu');
  const nav = document.getElementById('navigation');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  }
  menu.hidden = false;
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });

  const brands = document.querySelector('.brands');
  const instructions = document.querySelectorAll('.brand-guide p');
  function selectBrand(i) {
    Array.from(brands.children).forEach((button,j) => button.setAttribute('aria-pressed', String(i===j)));
    instructions.forEach((p,j) => p.hidden = j!==i+1);
  }
  Array.from(brands.children).forEach((button,i) => button.onclick = () => selectBrand(i));
  selectBrand(0);
  brands.hidden = false;

  const check = document.getElementById('kiem-tra');
  function revealDetails() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('.questions details')) target.open = true;
  }
  document.querySelectorAll('.intro a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      const target = document.getElementById(link.hash.slice(1));
      if (target?.matches('.questions details')) target.open = true;
    });
  });
  window.addEventListener('hashchange', revealDetails);
  revealDetails();
  if (!window.crypto?.subtle) return;
  const input = check.querySelector('input');
  const status = document.getElementById('check-status');
  input.parentElement.hidden = false;
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) {status.textContent='';return;}
    if (file.size > 70 * 1024 * 1024 || !file.name.toLowerCase().endsWith('.apk')) {
      status.textContent = 'Hãy chọn đúng tệp APK của phiên bản 1.0.3 (tối đa 70 MB).';
      return;
    }
    input.disabled = true;
    status.textContent = 'Đang kiểm tra trên thiết bị…';
    try {
      const bytes = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
      const digest = Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('');
      const match = Array.from(check.querySelectorAll('.checksum')).find(row => row.querySelector('code').textContent === digest);
      status.textContent = match
        ? 'Tệp khớp mã bản ' + match.querySelector('b').textContent + ' do Uplocket công bố.'
        : 'Tệp không khớp với hai bản 1.0.3 trên trang. Dừng cài đặt và kiểm tra lại nguồn tải.';
    } catch {
      status.textContent = 'Thiết bị không đọc được tệp. Hãy kiểm tra lại tệp đã chọn.';
    } finally {
      input.disabled = false;
    }
  };
})();
