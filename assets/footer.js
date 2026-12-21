(() => {
  'use strict';
  const frames = document.getElementById('frames');
  // Reveal before the smooth-scroll listener measures the anchor.
  function revealFrames() { frames.hidden = false; }
  document.querySelectorAll('a[href="#frames"]').forEach(link => link.addEventListener('click', revealFrames));
  function syncFrames() {
    if (!frames) return;
    frames.hidden = location.hash !== '#frames';
    if (!frames.hidden) requestAnimationFrame(() => frames.scrollIntoView({behavior:'instant'}));
  }
  window.addEventListener('hashchange', syncFrames);
  window.addEventListener('popstate', syncFrames);
  syncFrames();

  const dialog = document.querySelector('.gold-help');
  const labels = {guide:'Hướng dẫn', about:'Giới thiệu', contact:'Liên hệ hỗ trợ', terms:'Điều khoản', privacy:'Chính sách bảo mật', chat:'Trợ lý Locket Gold'};
  document.querySelectorAll('[data-help]').forEach(button => {
    button.addEventListener('click', () => {
      const id = button.dataset.help;
      dialog.querySelectorAll('section').forEach(section => section.hidden = section.id !== id);
      dialog.querySelector('h2').textContent = labels[id];
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
  document.getElementById('help-close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const {left,right,top,bottom} = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });

  const log = document.getElementById('help-log');
  const form = document.getElementById('help-ask');
  const input = form.querySelector('input');
  function answer(question) {
    const text = question.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
    if (/chua len|chua co|chuyen|thanh toan|nhan tien|tra cuu|ma don|qr/.test(text)) return 'Dùng khóa tra cứu ở mục “Tra cứu đơn” để kiểm tra. Đã nhận tiền nghĩa là đang chờ cửa hàng giao gói. Nếu đã chuyển tiền, đừng chuyển thêm.';
    if (/gia han|het han/.test(text)) return 'Kiểm tra ngày hết hạn trong mục “Tra cứu đơn”. Khi đặt gói mới, chọn ngày bắt đầu sau ngày hết hạn gói cũ.';
    if (/gia|bao nhieu|goi|dung thu/.test(text)) return 'Dùng thử miễn phí 3 ngày. Gói 1 năm giá 79.000đ. Gói vĩnh viễn giá 89.000đ.';
    if (/android|apk|32 bit|64 bit/.test(text)) return 'Chọn App Android, kiểm tra phiên bản máy và nguồn tải. Ứng dụng do Uplocket cung cấp, hãy xác nhận gói của bạn được hỗ trợ trước khi mua.';
    if (/dns|cai|ho so/.test(text)) return 'Mở trang bằng Safari trên iPhone, chọn “Cài lại DNS” và kiểm tra tài khoản. Đọc kỹ thông tin hồ sơ trước khi cài. Cài DNS không tự kích hoạt Gold.';
    if (/khung|vien/.test(text)) return 'Chọn “Đổi khung viền” dưới bảng giá, tìm khung, sau đó chọn “Tải khung PNG”.';
    if (/lien he|ho tro|zalo/.test(text)) return 'Bấm biểu tượng tai nghe để mở mục liên hệ. Đừng chia sẻ mã đơn hoặc thông tin ngân hàng ở nơi công khai.';
    return 'Mình trả lời tự động về bảng giá, cài DNS, khung viền và tra cứu đơn. Bạn chọn một chủ đề bên dưới nhé.';
  }
  function ask(question) {
    if (!question) return;
    const prompt = document.createElement('p');
    prompt.className = 'question';
    prompt.textContent = question;
    const reply = document.createElement('p');
    reply.textContent = answer(question);
    log.append(prompt,reply);
    while (log.children.length > 20) log.firstElementChild.remove();
    log.scrollTop = log.scrollHeight;
  }
  form.onsubmit = event => {event.preventDefault();ask(input.value.trim());form.reset();};
  document.querySelectorAll('.help-choices button').forEach(button => button.onclick = () => ask(button.textContent));
})();
