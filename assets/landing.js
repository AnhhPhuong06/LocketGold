(function () {
  'use strict';
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('.nav');
  menu.hidden = false;
  function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Mở menu'); }
  menu.addEventListener('click', function () {
    const open = !nav.classList.contains('open'); nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  });
  nav.addEventListener('click', function (event) { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });
  const preview = document.getElementById('preview-frame');
  const themes = document.querySelectorAll('.theme-button');
  document.querySelector('.frame-options').hidden = false;
  themes.forEach(function (button) { button.addEventListener('click', function () {
    preview.dataset.theme = button.dataset.theme;
    themes.forEach(function (item) { const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active)); });
  }); });
  let ocean = false;
  preview.addEventListener('click', function () {
    ocean = !ocean; const photo = document.getElementById('preview-photo');
    photo.src = ocean ? './assets/ocean.jpg' : './assets/puppy.jpg';
    photo.alt = ocean ? 'Ảnh minh họa: bờ biển xanh' : 'Ảnh minh họa: chú chó nhỏ';
    document.getElementById('preview-caption').textContent = ocean ? 'hôm nay mình đi trốn một chút ☀' : 'gửi bạn một chút dễ thương ♡';
  });
  document.querySelectorAll('[data-copy-bank]').forEach(function (button) {
    button.addEventListener('click', async function () {
      const status = button.parentElement.querySelector('[data-bank-copy-status]');
      try {
        await navigator.clipboard.writeText('1032313945');
        status.textContent = 'Đã sao chép số tài khoản 1032313945.';
      } catch (_) { status.textContent = 'Bạn có thể sao chép thủ công: 1032313945'; }
    });
  });
  const paymentQR = document.getElementById('account-payment-qr');
  const paymentQRError = document.getElementById('payment-qr-error');
  paymentQR.addEventListener('error', function () { paymentQR.hidden = true; paymentQRError.hidden = false; });
  paymentQR.addEventListener('load', function () { paymentQR.hidden = false; paymentQRError.hidden = true; });
  const memo = document.getElementById('payment-memo');
  memo.addEventListener('click', function () { memo.select(); });
  const modal = document.getElementById('account-modal');
  const form = document.getElementById('account-form');
  const accountInput = document.getElementById('account-link');
  const accountError = document.getElementById('account-error');
  const accountCheck = document.getElementById('account-check');
  const result = document.getElementById('account-result');
  const accountEntry = document.getElementById('account-entry');
  const accountTitle = document.getElementById('account-title');
  const accountInstructions = document.getElementById('account-instructions');
  const installPanel = document.getElementById('account-install');
  const entryTitle = accountTitle.textContent;
  const entryInstructions = accountInstructions.textContent;
  const lookupConfig = window.LocketLookupConfig || {};
  const lookupEnabled = lookupConfig.enabled === true && typeof lookupConfig.endpoint === 'string';
  const checkLabel = lookupEnabled ? 'Kiểm tra tại Uplocket' : 'Kiểm tra link Locket';
  accountCheck.textContent = checkLabel;
  document.getElementById('account-lookup-notice').hidden = !lookupEnabled;
  if (lookupEnabled) document.getElementById('account-disclaimer').textContent = 'Username được gửi đến Uplocket để tra cứu khi bạn nhấn kiểm tra. Chỉ các trường hiển thị công khai được trả về. Trạng thái từ Uplocket không phải xác nhận thuê bao chính thức từ Locket; không kích hoạt hoặc mua gói tại bước này.';
  const plans = {
    trial: { name: 'Gói dùng thử', duration: '3 ngày', price: 'Miễn phí' },
    year: { name: 'Locket Gold 1 Năm', duration: '1 năm', amount: 79000 },
    lifetime: { name: 'Locket Gold Vĩnh Viễn', duration: 'Vĩnh viễn', amount: 89000 },
    restore: { name: 'Cài lại hồ sơ DNS', duration: 'Tra cứu gói hiện có tại Uplocket', price: 'Tra cứu' }
  };
  let returnFocus = null;
  let account = null;
  for (const plan of [plans.year, plans.lifetime]) {
    plan.price = plan.amount.toLocaleString('vi-VN') + 'đ';
  }
  let selectedPlan = plans.year;
  let lookupController = null;
  let lookupResult = null;
  let lookupMessage = '';
  let backgroundState = [];
  let copyRevision = 0;
  function setAccountStep(step) {
    modal.querySelectorAll('.account-progress li').forEach(function (item, index) {
      if (index + 1 === step) item.setAttribute('aria-current', 'step'); else item.removeAttribute('aria-current');
      item.classList.toggle('is-past', index + 1 < step);
    });
    modal.querySelector('.account-panel').scrollTop = 0;
  }
  function resetCopy() {
    copyRevision++;
    document.getElementById('account-copy-status').textContent = '';
    document.getElementById('account-copy-fallback').hidden = true;
    document.getElementById('account-copy-value').value = '';
  }
  const shop = 'https://anhhphuongg-gold-orders.c-ng-ty-tnhh-1965.chatgpt.site';
  const get = id => document.getElementById(id);
  const orderButton = get('order-submit');
  const note = get('order-note');
  const keys = new Map();
  let checkout;
  function resetOrder() {
    checkout = null;
    get('order-panel').hidden = true;
    get('order-key').value = '';
    get('order-receipt').hidden = true;
    get('account-payment').hidden = true;
    orderButton.disabled = false;
    get('order-copy').textContent = 'Sao chép khóa';
    note.textContent = '';
  }
  function showOrder() {
    resetOrder();
    const plan = Object.keys(plans).find(key => plans[key] === selectedPlan);
    if (plan === 'restore') return;
    const storage = 'gold-order:' + account.username + ':' + plan;
    let key = keys.get(storage);
    try { key ||= sessionStorage.getItem(storage); } catch {}
    checkout = { plan, storage, key, username: account.username, amount: selectedPlan.amount || 0 };
    get('order-panel').hidden = false;
    get('order-title').textContent = selectedPlan.name + ' · ' + selectedPlan.price;
    note.textContent = 'Khi tạo đơn, cửa hàng lưu tên tài khoản, gói và thời điểm đặt. Người bán kiểm tra và giao gói thủ công.';
    orderButton.textContent = key ? 'Xem đơn vừa tạo' : 'Tạo đơn cho @' + account.username;
  }
  orderButton.addEventListener('click', async () => {
    const current = checkout;
    if (!current || orderButton.disabled) return;
    orderButton.disabled = true;
    get('account-payment').hidden = true;
    note.textContent = 'Đang kiểm tra đơn…';
    try {
      if (!current.key) {
        current.key = Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2, '0')).join('');
        keys.set(current.storage, current.key);
        try { sessionStorage.setItem(current.storage, current.key); } catch {}
      }
      const response = await fetch(shop + '/api/orders', {
        method: 'POST', headers: { 'Content-Type':'application/json', 'X-Receipt':current.key },
        body: JSON.stringify({username:current.username,plan:current.plan}),
        signal: AbortSignal.timeout(15000), referrerPolicy:'no-referrer'
      });
      const data = await response.json();
      if (current !== checkout) return;
      if (!response.ok) throw Error(data.error || 'Chưa thể tạo đơn.');
      if (data.amount !== current.amount || data.plan !== current.plan || data.username !== current.username)
        throw Error('Thông tin đơn không khớp. Vui lòng tải lại trang.');
      const states = {pending:'Chờ xác nhận',paid:'Đã nhận tiền, chờ giao gói',fulfilled:'Đã giao gói',expired:'Hết hạn',cancelled:'Đã hủy'};
      note.textContent = 'LG' + data.code + ' · ' + states[data.state] +
        (data.expires ? ' · Hạn ' + new Date(data.expires).toLocaleString('vi-VN') : '');
      get('order-key').value = current.key;
      get('order-receipt').hidden = false;
      orderButton.textContent = 'Cập nhật trạng thái đơn';
      if (data.state === 'pending' && data.amount) {
        const qr = new URL(data.qr);
        if (qr.origin !== 'https://img.vietqr.io' || qr.pathname !== '/image/970436-1032313945-compact2.png' ||
          qr.searchParams.get('amount') !== String(data.amount) || qr.searchParams.get('addInfo') !== 'LG'+data.code ||
          data.memo !== 'LG'+data.code) throw Error('Không thể xác minh QR. Vui lòng liên hệ người bán.');
        memo.value = data.memo;
        get('account-payment').querySelector('h3').textContent = selectedPlan.name + ' · ' + selectedPlan.price;
        get('qr-amount').textContent = selectedPlan.price;
        paymentQR.alt = 'QR Vietcombank ' + selectedPlan.price + ' · ' + data.memo;
        paymentQRError.hidden = true;
        paymentQR.hidden = false;
        paymentQR.src = qr.href;
        get('account-payment-qr-open').href = qr.href;
        get('account-payment').hidden = false;
      }
      if (['expired','cancelled'].includes(data.state)) {
        keys.delete(current.storage);
        try { sessionStorage.removeItem(current.storage); } catch {}
        note.textContent += '. Mở lại gói để tạo đơn mới.';
      }
    } catch (error) {
      if (current !== checkout) return;
      note.textContent = error.name === 'Error' ? error.message : 'Chưa kết nối được. Thử lại để kiểm tra cùng đơn.';
      orderButton.textContent = 'Thử lại';
    } finally {
      if (current === checkout) orderButton.disabled = false;
    }
  });
  get('order-copy').addEventListener('click', async function () {
    try { await navigator.clipboard.writeText(get('order-key').value); this.textContent = 'Đã sao chép khóa'; }
    catch { get('order-key').focus(); get('order-key').select(); }
  });

  function resetAccountResult() {
    resetOrder();
    if (lookupController) lookupController.abort();
    lookupController = null; lookupResult = null; lookupMessage = '';
    account = null; result.hidden = true; accountCheck.hidden = false;
    document.getElementById('account-payment').hidden = true;
    document.getElementById('payment-memo').value = '';
    paymentQR.hidden = true;
    paymentQR.removeAttribute('src');
    document.getElementById('account-payment-qr-open').removeAttribute('href');
    paymentQRError.hidden = true;
    modal.querySelectorAll('[data-bank-copy-status]').forEach(function (el) { el.textContent = ''; });
    installPanel.hidden = true; resetCopy(); setAccountStep(1);
    document.getElementById('account-details').open = false;
    accountCheck.textContent = checkLabel;
    form.removeAttribute('aria-busy');
    form.hidden = false;
    accountEntry.hidden = false;
    modal.classList.remove('has-result');
    accountTitle.textContent = selectedPlan === plans.restore ? 'Tìm lại tài khoản Locket' : entryTitle;
    accountInstructions.textContent = entryInstructions;
    accountInstructions.hidden = false;
    document.getElementById('account-lookup-notice').hidden = !lookupEnabled;
    modal.setAttribute('aria-describedby', 'account-instructions account-disclaimer');
    accountInput.readOnly = false;
    document.getElementById('account-file-details').open = false;
  }
  function showAccountDetails() {
    const profiles = window.LocketPublicProfiles;
    const cached = profiles && Object.prototype.hasOwnProperty.call(profiles, account.username) ? profiles[account.username] : null;
    const profile = lookupResult ? { displayName: lookupResult.name, avatar: lookupResult.avatar || cached?.avatar, checkedAt: lookupResult.checked_at } : cached;
    showOrder();
    const currentAccount = account;
    const avatar = document.getElementById('account-avatar');
    const initials = account.username.slice(0, 2).toUpperCase();
    avatar.textContent = initials;
    document.getElementById('account-display-name').textContent = profile?.displayName || account.username;
    document.getElementById('account-detail-name').textContent = profile?.displayName || 'Chưa có dữ liệu';
    const source = document.getElementById('account-photo-source');
    source.hidden = true; source.textContent = '';
    let avatarSource = null;
    if (profile && typeof profile.avatar === 'string') {
      if (profile.avatar.startsWith('./assets/public-profiles/')) avatarSource = profile.avatar;
      else {
        try {
          const url = new URL(profile.avatar);
          if (url.protocol === 'https:' && (url.hostname.endsWith('.locketcamera.com') || url.hostname === 'firebasestorage.googleapis.com')) avatarSource = url.href;
        } catch (_) {}
      }
    }
    if (avatarSource) {
      const photo = document.createElement('img');
      photo.alt = ''; photo.width = 38; photo.height = 38; photo.decoding = 'async';
      photo.referrerPolicy = 'no-referrer';
      photo.addEventListener('load', function () {
        if (account === currentAccount) avatar.replaceChildren(photo);
      }, { once: true });
      photo.addEventListener('error', function () {
        if (account !== currentAccount) return;
        avatar.textContent = initials; if (!lookupResult) source.hidden = true;
      }, { once: true });
      photo.src = avatarSource;
      const checkedAt = new Date(profile.checkedAt);
      const date = Number.isFinite(checkedAt.getTime()) ? new Intl.DateTimeFormat('vi-VN').format(checkedAt) : '';
      source.textContent = 'Ảnh từ trang cá nhân công khai' + (date ? ' · lưu ngày ' + date : '');
      source.hidden = false;
    }
    if (lookupResult) {
      const checkedAt = new Date(lookupResult.checked_at);
      source.textContent = 'Theo Uplocket' + (Number.isFinite(checkedAt.getTime()) ? ' · tra cứu ' + new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format(checkedAt) : '');
      source.hidden = false;
    }
    const profileLink = document.getElementById('account-detail-link');
    profileLink.href = account.url; profileLink.textContent = account.url;
    document.getElementById('account-detail-plan').textContent = selectedPlan.name;
    document.getElementById('account-detail-price').textContent = selectedPlan.price;
    document.getElementById('account-detail-duration').textContent = selectedPlan.duration;
    const gold = lookupResult?.is_gold;
    const badge = modal.querySelector('.account-gold-status');
    badge.dataset.status = gold === true ? 'active' : gold === false ? 'inactive' : 'unknown';
    badge.textContent = gold === true ? 'ĐÃ CÓ GOLD' : gold === false ? 'CHƯA CÓ GOLD' : 'CHƯA XÁC MINH';
    document.getElementById('account-provider-gold').textContent = gold === true ? 'Đã có Gold' : gold === false ? 'Chưa có Gold' : 'Chưa xác minh';
    document.getElementById('account-provider-package').textContent = lookupResult?.package_name || 'Chưa có dữ liệu';
    const packageExpiry = new Date(lookupResult?.expires_at || '');
    document.getElementById('account-provider-expiry').textContent = Number.isFinite(packageExpiry.getTime()) ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format(packageExpiry) : 'Chưa có dữ liệu';
    document.getElementById('account-provider-note').textContent = gold === true ? 'Theo Uplocket, tài khoản đã có Gold; chưa xác nhận thuê bao chính thức từ Locket. Hồ sơ tải là bản DNS chung.' : gold === false ? 'Uplocket chưa ghi nhận Gold cho tài khoản này. Bạn có thể tải hồ sơ DNS chung ngay tại đây; hồ sơ không cấp hoặc kích hoạt gói Gold.' : lookupMessage || 'Chưa đủ dữ liệu để xác định Gold. Bạn vẫn có thể tải hồ sơ DNS chung tại đây; tải hồ sơ không thay đổi trạng thái Gold.';
    document.getElementById('account-lookup-retry').hidden = !lookupMessage;
    const primary = document.getElementById('account-primary-action');
    primary.href = './AnhhPhuongg.mobileconfig';
    primary.download = 'AnhhPhuongg.mobileconfig';
    primary.removeAttribute('target'); primary.removeAttribute('rel');
    primary.textContent = gold === true ? 'Tải lại hồ sơ DNS' : 'Tải hồ sơ DNS hiện có';
    const info = window.LocketProfileInfo;
    const file = info?.profiles?.['AnhhPhuongg.mobileconfig'];
    document.getElementById('account-dns-size').textContent = file && Number.isFinite(file.bytes) ? new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(file.bytes / 1024) + ' KB' : 'Chưa có dữ liệu';
    document.getElementById('account-dns-protocol').textContent = info?.dns?.protocol || 'Chưa có dữ liệu';
    document.getElementById('account-dns-server').textContent = info?.dns?.serverUrl || 'Chưa có dữ liệu';
    const certExpiry = new Date(info?.certificate?.notAfter || '');
    document.getElementById('account-dns-certificate-expiry').textContent = Number.isFinite(certExpiry.getTime()) ? new Intl.DateTimeFormat('vi-VN').format(certExpiry) : 'Chưa có dữ liệu';
  }
  function clearAccountError() { accountError.hidden = true; accountError.textContent = ''; accountInput.removeAttribute('aria-invalid'); }
  function syncAccountCheck() {
    try { window.LocketLink.parse(accountInput.value); accountCheck.disabled = false; }
    catch (_) { accountCheck.disabled = true; }
  }
  function closeAccountModal() {
    if (lookupController) lookupController.abort();
    lookupController = null;
    modal.hidden = true; resetCopy(); document.body.classList.remove('modal-open');
    backgroundState.forEach(function (entry) {
      entry.element.inert = entry.inert;
      if (entry.hidden === null) entry.element.removeAttribute('aria-hidden'); else entry.element.setAttribute('aria-hidden', entry.hidden);
    });
    backgroundState = [];
    if (returnFocus) returnFocus.focus();
  }
  document.querySelectorAll('[data-plan]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !window.LocketLink) return;
      const plan = plans[link.dataset.plan]; if (!plan) return;
      selectedPlan = plan;
      event.preventDefault(); closeMenu(); returnFocus = link;
      resetAccountResult(); clearAccountError();
      document.getElementById('account-plan-name').textContent = plan.name;
      document.getElementById('account-plan-duration').textContent = plan.duration;
      document.getElementById('account-plan-price').textContent = plan.price;
      syncAccountCheck();
      modal.hidden = false; document.body.classList.add('modal-open');
      backgroundState = Array.from(document.body.children).filter(function (element) { return element !== modal && !['SCRIPT', 'SVG'].includes(element.tagName.toUpperCase()); }).map(function (element) {
        const entry = { element: element, inert: !!element.inert, hidden: element.getAttribute('aria-hidden') };
        element.inert = true; element.setAttribute('aria-hidden', 'true'); return entry;
      });
      accountInput.focus();
    });
  });
  modal.querySelector('.account-close').addEventListener('click', closeAccountModal);
  modal.addEventListener('click', function (event) { if (event.target === modal) closeAccountModal(); });
  document.addEventListener('keydown', function (event) {
    if (modal.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closeAccountModal(); return; }
    if (event.key === 'Tab') {
      const focusable = Array.from(modal.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), summary, [tabindex="0"]')).filter(function (element) { return !element.closest('[hidden]') && (!element.closest('details:not([open])') || element.tagName === 'SUMMARY'); });
      const first = focusable[0]; const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    }
  });
  accountInput.addEventListener('input', function () { resetAccountResult(); clearAccountError(); syncAccountCheck(); });
  accountInput.addEventListener('blur', function () {
    if (!accountInput.value.trim()) return;
    try { window.LocketLink.parse(accountInput.value); }
    catch (error) { accountError.textContent = error.message; accountError.hidden = false; accountInput.setAttribute('aria-invalid', 'true'); }
  });
  form.addEventListener('submit', async function (event) {
    event.preventDefault(); clearAccountError();
    if (lookupController) return;
    try { account = window.LocketLink.parse(accountInput.value); }
    catch (error) { accountError.textContent = error.message; accountError.hidden = false; accountInput.setAttribute('aria-invalid', 'true'); accountInput.focus(); return; }
    accountInput.value = account.url;
    const currentAccount = account;
    lookupResult = null; lookupMessage = '';
    if (lookupEnabled) {
      const controller = new AbortController();
      lookupController = controller;
      accountCheck.disabled = true; accountCheck.textContent = 'Đang tra cứu…';
      form.setAttribute('aria-busy', 'true');
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch(lookupConfig.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: account.username }), signal: controller.signal, credentials: 'omit' });
        const data = await response.json();
        if (account !== currentAccount || modal.hidden || lookupController !== controller) return;
        if (!response.ok || data.success !== true || data.provider !== 'uplocket' || typeof data.username !== 'string' || data.username.toLowerCase() !== account.username.toLowerCase()) throw new Error('Lookup unavailable');
        lookupResult = data;
      } catch (_) {
        if (account !== currentAccount || modal.hidden || lookupController !== controller) return;
        lookupMessage = 'Chưa kết nối được Uplocket. Trạng thái Gold chưa xác định; bạn có thể thử tra cứu lại.';
      } finally {
        clearTimeout(timeout);
        if (lookupController === controller) {
          lookupController = null;
          accountCheck.textContent = checkLabel; form.removeAttribute('aria-busy'); syncAccountCheck();
        }
      }
      if (account !== currentAccount || modal.hidden) return;
    }
    accountInput.readOnly = true;
    document.getElementById('account-username').textContent = '@' + account.username;
    showAccountDetails();
    document.getElementById('account-profile').href = account.url;
    form.hidden = true;
    modal.classList.add('has-result');
    accountTitle.textContent = 'Xác nhận tài khoản';
    setAccountStep(2);
    accountInstructions.hidden = true;
    document.getElementById('account-lookup-notice').hidden = true;
    modal.setAttribute('aria-describedby', 'account-disclaimer');
    accountCheck.hidden = true; result.hidden = false;
    accountTitle.focus();
  });
  function refreshAccount() {
    if (!account || lookupController) return;
    resetAccountResult(); syncAccountCheck(); form.requestSubmit();
  }
  document.getElementById('account-lookup-retry').addEventListener('click', refreshAccount);
  document.getElementById('account-refresh').addEventListener('click', refreshAccount);
  document.getElementById('account-copy').addEventListener('click', async function () {
    if (!account) return;
    const currentAccount = account;
    const revision = ++copyRevision;
    const username = account.username;
    document.getElementById('account-copy-status').textContent = '';
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(username);
      if (account !== currentAccount || modal.hidden || revision !== copyRevision) return;
      document.getElementById('account-copy-fallback').hidden = true;
      document.getElementById('account-copy-status').textContent = 'Đã sao chép @' + username + '.';
    } catch (_) {
      if (account !== currentAccount || modal.hidden || revision !== copyRevision) return;
      document.getElementById('account-copy-fallback').hidden = false;
      const input = document.getElementById('account-copy-value'); input.value = username; input.focus(); input.select();
    }
  });
  document.getElementById('account-install-open').addEventListener('click', function () {
    if (!account) return;
    result.hidden = true; installPanel.hidden = false;
    document.getElementById('account-install-account').textContent = '@' + account.username;
    accountTitle.textContent = 'Cài đặt hồ sơ DNS';
    setAccountStep(3); accountTitle.focus();
  });
  document.getElementById('account-install-back').addEventListener('click', function () {
    installPanel.hidden = true; result.hidden = false;
    accountTitle.textContent = 'Xác nhận tài khoản';
    setAccountStep(2); document.getElementById('account-install-open').focus();
  });
  modal.querySelector('.account-edit').addEventListener('click', function () { resetAccountResult(); clearAccountError(); accountInput.focus(); accountInput.select(); });
}());
