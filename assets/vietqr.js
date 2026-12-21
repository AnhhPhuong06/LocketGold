// NAPAS 247 transfer to account. All field values below are ASCII.
const LocketVietQR = (() => {
  const field = (tag, value) => tag + String(value.length).padStart(2, '0') + value;

  function checksum(text) {
    let crc = 0xffff;
    for (const char of text) {
      crc ^= char.charCodeAt(0) << 8;
      for (let bit = 0; bit < 8; bit++) {
        crc = ((crc << 1) ^ ((crc & 0x8000) ? 0x1021 : 0)) & 0xffff;
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }

  function payload({bin, accountNumber}, amount, memo) {
    if (!/^\d{6}$/.test(bin) || !/^\d{1,19}$/.test(accountNumber) ||
        !Number.isSafeInteger(amount) || amount <= 0 || !/^LG[0-9A-F]{16}$/.test(memo)) {
      throw Error('Thông tin chuyển khoản không hợp lệ.');
    }
    const account = field('00', bin) + field('01', accountNumber);
    const napas = field('00', 'A000000727') + field('01', account) + field('02', 'QRIBFTTA');
    const data = '000201010212' + field('38', napas) + '5303704' + field('54', String(amount)) +
      '5802VN' + field('62', field('08', memo)) + '6304';
    return data + checksum(data);
  }

  function png(data, ready) {
    const qr = qrcode(0, 'M');
    qr.addData(data, 'Alphanumeric');
    qr.make();
    const canvas = document.createElement('canvas');
    const scale = 12, margin = 4 * scale;
    canvas.width = canvas.height = qr.getModuleCount() * scale + 2 * margin;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.translate(margin, margin);
    qr.renderTo2dContext(ctx, scale);
    canvas.toBlob(ready, 'image/png');
  }
  return {payload, png};
})();
if (typeof module !== 'undefined') module.exports = LocketVietQR;
