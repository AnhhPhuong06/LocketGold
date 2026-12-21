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
  const paymentQR = document.getElementById('account-payment-qr');
  const paymentQRError = document.getElementById('payment-qr-error');
  const qrLink = document.getElementById('account-payment-qr-open');
  const qrCaption = qrLink.closest('figcaption');
  let qrJob;
  function clearPaymentQR() {
    qrJob = null;
    if (qrLink.hasAttribute('href')) URL.revokeObjectURL(qrLink.href);
    qrLink.removeAttribute('href');
    paymentQR.removeAttribute('src');
    qrCaption.hidden = paymentQR.hidden = paymentQRError.hidden = true;
  }
  function qrFailed() {
    clearPaymentQR();
    paymentQRError.hidden = false;
  }
  paymentQR.addEventListener('error', qrFailed);
  function showPaymentQR(data) {
    if (qrJob?.memo === data.memo) return;
    clearPaymentQR();
    const job = qrJob = {memo:data.memo};
    try {
      const payload = LocketVietQR.payload(data.qr, data.amount, data.memo);
      LocketVietQR.png(payload, blob => {
        if (job !== qrJob) return;
        if (!blob) return qrFailed();
        paymentQR.alt = 'VietQR Liobank · '+selectedPlan.price+' · '+data.memo;
        paymentQR.src = qrLink.href = URL.createObjectURL(blob);
        paymentQR.hidden = qrCaption.hidden = false;
      });
    } catch { qrFailed(); }
  }
  const memo = document.getElementById('payment-memo');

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
  const checkLabel = 'Kiểm tra tài khoản';
  accountCheck.textContent = checkLabel;
  document.getElementById('account-lookup-notice').hidden = false;
  if (!lookupEnabled) document.getElementById('account-lookup-notice').textContent = 'Username được gửi đến cửa hàng để kiểm tra đơn.';
  if (lookupEnabled) document.getElementById('account-disclaimer').textContent = 'Username được gửi đến cửa hàng để kiểm tra đơn và Uplocket để tra cứu hồ sơ. Chỉ các trường hiển thị công khai được trả về. Trạng thái từ Uplocket không phải xác nhận thuê bao chính thức từ Locket; không kích hoạt hoặc mua gói tại bước này.';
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
  const shell = modal.querySelector('.account-panel');
  const badge = modal.querySelector('.account-badge');
  const dateInput = get('start-date');
  const clock = get('pay-clock');
  const keys = new Map();
  let checkout, tick, poll;
  const today = () => new Date(Date.now()+7*3600000).toISOString().slice(0,10);
  const dateText = iso => iso.split('-').reverse().join('/');
  const readKey = name => {
    try { return keys.get(name) || sessionStorage.getItem(name); } catch { return keys.get(name); }
  };
  function storeKey(name,value) {
    if(value) keys.set(name,value); else keys.delete(name);
    try {
      if(value) sessionStorage.setItem(name,value); else sessionStorage.removeItem(name);
    } catch {}
  }
  function errorAt(id,message='') {
    get(id).textContent = message;
    get(id).hidden = !message;
  }
  function selectDate(custom) {
    get('start-today').setAttribute('aria-pressed',String(!custom));
    get('start-choose').setAttribute('aria-pressed',String(custom));
    dateInput.hidden = !custom;
    dateInput.min = today();
    if(!custom) dateInput.value = '';
    if(custom && !dateInput.value) dateInput.value = today();
    errorAt('order-error');
  }
  get('start-today').onclick = () => selectDate(false);
  get('start-choose').onclick = () => {
    selectDate(true);
    dateInput.focus();
    try { dateInput.showPicker?.(); } catch {}
  };
  function stopTimers() {
    clearInterval(tick);
    clearInterval(poll);
  }
  function resetOrder() {
    stopTimers();
    checkout = null;
    modal.classList.remove('shop-flow','paying');
    badge.textContent = 'Nâng cấp Locket Gold';
    for (const id of ['start-picker','pay-view','order-panel','order-key','pay-clock','account-payment','pay-retry']) get(id).hidden = true;
    get('order-key').value = '';
    clearPaymentQR();
    get('order-copy').textContent = 'Sao chép khóa tra cứu';
    orderButton.disabled = false;
    get('pay-refresh').disabled = false;
    get('start-today').disabled = get('start-choose').disabled = dateInput.disabled = false;
    errorAt('pay-error'); errorAt('order-error');
  }
  function showOrder() {
    resetOrder();
    const plan = Object.keys(plans).find(key => plans[key] === selectedPlan);
    if (plan === 'restore') return;
    modal.classList.add('shop-flow');
    const storage = 'gold-order:' + account.username + ':' + plan;
    const key = readKey(storage);
    const start = key && readKey(storage+':date');
    checkout = {plan,storage,key,start,username:account.username,amount:selectedPlan.amount || 0};
    get('order-panel').hidden = get('start-picker').hidden = false;
    selectDate(!!start);
    if(start)dateInput.value = start;
    if(key)get('start-today').disabled = get('start-choose').disabled = dateInput.disabled = true;
    orderButton.textContent = key ? 'Xem đơn đã tạo · '+selectedPlan.price :
      selectedPlan.amount ? 'Tiếp tục thanh toán · '+selectedPlan.price : 'Xác nhận dùng thử miễn phí';
  }
  function forget(current) {
    storeKey(current.storage,null);
    storeKey(current.storage+':date',null);
  }
  function renderOrder(current,data) {
    if(current!==checkout)return;
    if (data.amount!==current.amount || data.plan!==current.plan || data.username!==current.username ||
        !/^[0-9A-F]{16}$/.test(data.code) || (current.code && data.code!==current.code))
      throw Error('Thông tin đơn không khớp. Hãy kiểm tra lại.');
    const paying = data.state==='pending' && data.amount>0;
    const seconds = Math.max(0,Math.ceil((data.qr_until-data.server_time)/1000));
    if(paying && seconds>0){
      const qr = data.qr;
      if(qr?.bin!==get('pay-name').dataset.bin || qr.bank!==get('pay-name').textContent ||
         qr.accountNumber!==get('pay-bank').textContent || qr.accountName!==get('pay-owner').textContent ||
         data.memo!=='LG'+data.code) {
        clearPaymentQR();
        get('account-payment').hidden = true;
        throw Error('Thông tin chuyển khoản không khớp. Vui lòng tải lại trang trước khi thanh toán.');
      }
      showPaymentQR(data);
      memo.textContent=data.memo;
      get('qr-amount').textContent=selectedPlan.price;
      get('qr-amount').dataset.raw=String(data.amount);
    }
    const opening=!current.code;
    current.code=data.code;
    // A new or unpaid order cannot change an existing paid badge.
    if (data.amount > 0 && data.paid && ['paid','fulfilled'].includes(data.state)) {
      updateShopBadge(true);
    }
    current.state=data.state;
    current.until=Date.now()+data.qr_until-data.server_time;
    modal.classList.add('paying');
    get('order-panel').hidden=true;
    get('pay-view').hidden=false;
    get('order-key').value=current.key;
    const qrActive=paying && seconds>0;
    if(!qrActive) {
      clearPaymentQR();
      memo.textContent='';
    }
    get('account-payment').hidden=clock.hidden=!qrActive;
    get('pay-retry').hidden=!(paying && !qrActive);
    badge.textContent=qrActive?'VietQR':selectedPlan.name;
    const titles={pending:paying?(qrActive?'Quét mã để thanh toán':'Đã hết thời gian quét mã'):'Đã nhận yêu cầu dùng thử',paid:'Đã nhận thanh toán',fulfilled:'Đã giao gói',expired:'Gói đã hết hạn',cancelled:'Đơn đã hủy'};
    accountTitle.textContent=titles[data.state]||'Trạng thái đơn';
    const states={
      pending:paying?(qrActive?'Đang chờ cửa hàng xác nhận chuyển khoản.':'Nếu đã chuyển, không chuyển thêm. Đơn vẫn được đối soát. Hãy kiểm tra lại trạng thái.'):'Cửa hàng sẽ kiểm tra và xác nhận lượt dùng thử.',
      paid:'Cửa hàng đã xác nhận tiền và đang chờ giao gói.',
      fulfilled:data.expires?'Hạn gói: '+new Date(data.expires).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'Gói vĩnh viễn đã được cửa hàng xác nhận.',
      expired:'Bạn có thể chọn gói mới.',cancelled:'Vui lòng không chuyển tiền cho đơn này.'
    };
    get('order-note').textContent=states[data.state]||'';
    get('order-note').classList.toggle('waiting',data.state==='pending'||data.state==='paid');
    get('pay-summary').textContent='@'+current.username+' · '+(qrActive?dateText(data.start_on||new Date(data.created+25200000).toISOString().slice(0,10)):'LG'+data.code);
    get('pay-summary').title='Tài khoản và ngày bắt đầu dự kiến hoặc mã đơn';
    if(['cancelled','expired'].includes(data.state))forget(current);
    errorAt('pay-error');
    clearInterval(tick);
    if(qrActive){
      const update=()=>{
        const left=Math.max(0,Math.ceil((current.until-Date.now())/1000));
        clock.textContent='⌛ '+String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
        if(!left)renderOrder(current,{...data,server_time:data.qr_until});
      };
      tick=setInterval(update,1000);
      update();
    }
    if(opening){
      shell.scrollTop=0;
      accountTitle.focus({preventScroll:true});
      poll=setInterval(()=>{if(!document.hidden && !modal.hidden)refreshOrder();},15000);
    }
    if(!['pending','paid'].includes(data.state) || (paying && !qrActive))stopTimers();
  }
  async function requestOrder(current,create){
    const body=create?{username:current.username,plan:current.plan,...(current.start?{start_on:current.start}:{})}:{};
    const response=await fetch(shop+(create?'/api/orders':'/api/status'),{
      method:'POST',headers:{'Content-Type':'application/json','X-Receipt':current.key},
      body:JSON.stringify(body),signal:AbortSignal.timeout(15000),referrerPolicy:'no-referrer'
    });
    const data=await response.json();
    if(current!==checkout)return;
    if(!response.ok){
      if([400,404,429].includes(response.status)&&!current.code){forget(current);current.key=null;}
      throw Error(data.error||'Vui lòng thử lại.');
    }
    renderOrder(current,data);
  }
  async function refreshOrder(){
    const current=checkout;
    if(!current?.code||current.busy)return;
    current.busy=true;
    get('pay-refresh').disabled=true;
    try{await requestOrder(current,false);}
    catch{if(checkout===current)errorAt('pay-error','Chưa cập nhật được trạng thái. Hãy kiểm tra lại trước khi chuyển tiền.');}
    finally{current.busy=false;if(checkout===current)get('pay-refresh').disabled=false;}
  }
  get('pay-refresh').onclick=refreshOrder;
  get('pay-retry').onclick=async()=>{
    const current=checkout;
    if(!current||current.busy||!confirm('Chỉ tạo đơn mới khi bạn chưa chuyển tiền cho đơn cũ. Tiếp tục?'))return;
    await refreshOrder();
    if(checkout!==current||!get('pay-error').hidden||current.state!=='pending'||!get('account-payment').hidden)return;
    forget(current);
    showOrder();
    accountTitle.textContent='Xác nhận tài khoản';
    shell.scrollTop=0;
  };
  orderButton.onclick=async()=>{
    const current=checkout;
    if(!current||orderButton.disabled)return;
    if(!current.key&&!dateInput.hidden&&(!dateInput.value||dateInput.value<today()||!dateInput.validity.valid)){
      errorAt('order-error','Chọn ngày từ hôm nay theo giờ Việt Nam.');return;
    }
    errorAt('order-error');
    orderButton.disabled=true;
    const label=orderButton.textContent;
    orderButton.textContent='Đang kiểm tra đơn…';
    get('start-today').disabled=get('start-choose').disabled=dateInput.disabled=true;
    try{
      if(!current.key){
        current.start=dateInput.hidden?null:dateInput.value;
        current.key=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
        storeKey(current.storage,current.key);
        storeKey(current.storage+':date',current.start);
      }
      await requestOrder(current,true);
    }catch(e){
      if(checkout===current)errorAt('order-error',e.name==='Error'?e.message:'Chưa kết nối được. Vui lòng thử lại cùng đơn.');
    }finally{
      if(checkout===current){
        orderButton.disabled=false;
        orderButton.textContent=label;
        if(!current.key)get('start-today').disabled=get('start-choose').disabled=dateInput.disabled=false;
      }
    }
  };
  async function copyValue(button,value,field){
    const text=button.textContent;
    button.disabled=true;
    try{await navigator.clipboard.writeText(value);button.textContent='Đã chép';}
    catch{
      if(field){field.hidden=false;field.focus();field.select();}
      else window.prompt('Sao chép thông tin chuyển khoản',value);
    }
    setTimeout(()=>{button.textContent=text;button.disabled=false;},1600);
  }
  modal.querySelectorAll('[data-transfer]').forEach(button=>{
    const field=get(button.dataset.transfer);
    button.onclick=()=>copyValue(button,field.dataset.raw||field.textContent);
  });
  get('order-copy').onclick=function(){copyValue(this,get('order-key').value,get('order-key'));};

  function resetAccountResult() {
    resetOrder();
    if (lookupController) lookupController.abort();
    lookupController = null; lookupResult = null; lookupMessage = '';
    account = null; result.hidden = true; accountCheck.hidden = false;
    document.getElementById('account-payment').hidden = true;
    memo.textContent = '';
    paymentQR.hidden = true;
    paymentQRError.hidden = true;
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
    document.getElementById('account-lookup-notice').hidden = false;
    modal.setAttribute('aria-describedby', 'account-instructions account-disclaimer');
    accountInput.readOnly = false;
    document.getElementById('account-file-details').open = false;
  }
  function updateShopBadge(hasPaidOrder) {
    const label = modal.querySelector('.account-gold-status');
    const hint = get('shop-badge-note');
    label.dataset.status = hasPaidOrder === true ? 'active' : hasPaidOrder === false ? 'inactive' : 'unknown';
    label.textContent = hasPaidOrder === true ? 'ĐÃ CÓ GOLD' : hasPaidOrder === false ? 'CHƯA CÓ GOLD' : 'LỖI TRA CỨU';
    hint.hidden = hasPaidOrder === false;
    hint.textContent = hasPaidOrder === true
      ? 'Cửa hàng đã xác nhận thanh toán. Tra cứu đơn để xem tình trạng giao gói.'
      : 'Chưa kiểm tra được đơn tại cửa hàng. Vui lòng thử lại.';
  }
  function showAccountDetails(hasPaidOrder) {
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
    updateShopBadge(hasPaidOrder);
    document.getElementById('account-provider-gold').textContent = gold === true ? 'Đã có Gold' : gold === false ? 'Chưa có Gold' : 'Chưa xác minh';
    document.getElementById('account-provider-package').textContent = lookupResult?.package_name || 'Chưa có dữ liệu';
    const packageExpiry = new Date(lookupResult?.expires_at || '');
    document.getElementById('account-provider-expiry').textContent = Number.isFinite(packageExpiry.getTime()) ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format(packageExpiry) : 'Chưa có dữ liệu';
    document.getElementById('account-provider-note').textContent = gold === true ? 'Theo Uplocket, tài khoản đã có Gold; chưa xác nhận thuê bao chính thức từ Locket. Hồ sơ tải là bản DNS chung.' : gold === false ? 'Uplocket chưa ghi nhận Gold cho tài khoản này. Bạn có thể tải hồ sơ DNS chung ngay tại đây; hồ sơ không cấp hoặc kích hoạt gói Gold.' : lookupMessage || 'Chưa đủ dữ liệu để xác định Gold. Bạn vẫn có thể tải hồ sơ DNS chung tại đây; tải hồ sơ không thay đổi trạng thái Gold.';
    document.getElementById('account-lookup-retry').hidden = hasPaidOrder !== null && (!lookupMessage || selectedPlan !== plans.restore);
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
    modal.hidden = true; resetOrder(); resetCopy(); document.body.classList.remove('modal-open');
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
    const controller = new AbortController();
    lookupController = controller;
    accountCheck.disabled = true; accountCheck.textContent = 'Đang tra cứu…';
    form.setAttribute('aria-busy', 'true');
    const timeout = setTimeout(() => controller.abort(), 12000);
    const post = async url => {
      const response = await fetch(url, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({username:currentAccount.username}),
        signal:controller.signal, credentials:'omit', referrerPolicy:'no-referrer'
      });
      if (!response.ok) throw Error('Lookup unavailable');
      return response.json();
    };
    // Profile data and the shop badge are separate sources of truth.
    const [profile, orders] = await Promise.allSettled([
      lookupEnabled ? post(lookupConfig.endpoint) : null,
      post(shop + '/api/order-badge')
    ]);
    clearTimeout(timeout);
    if (account !== currentAccount || modal.hidden || lookupController !== controller) return;
    lookupController = null;
    accountCheck.textContent = checkLabel;
    form.removeAttribute('aria-busy');
    syncAccountCheck();
    const data = profile.value;
    if (data?.success === true && data.provider === 'uplocket' &&
        typeof data.username === 'string' && data.username.toLowerCase() === currentAccount.username.toLowerCase()) {
      lookupResult = data;
    } else if (lookupEnabled) {
      lookupMessage = 'Chưa kết nối được Uplocket. Bạn có thể thử tra cứu lại.';
    }
    const hasPaidOrder = typeof orders.value?.has_order === 'boolean' ? orders.value.has_order : null;
    accountInput.readOnly = true;
    document.getElementById('account-username').textContent = '@' + account.username;
    showAccountDetails(hasPaidOrder);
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
