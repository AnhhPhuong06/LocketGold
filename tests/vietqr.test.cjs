const test = require('node:test');
const assert = require('node:assert/strict');
const {payload} = require('../assets/vietqr');

const receiver = {bin:'963369', accountNumber:'260288889999'};
const memo = 'LGA123456789012345';

test('Liobank NAPAS 247 QR includes the account, exact VND amount and LG reference', () => {
  // Reference values independently generated with vietnam-qr-pay 1.6.0.
  const prefix = '00020101021238560010A0000007270126000696336901122602888899990208QRIBFTTA5303704';
  assert.equal(payload(receiver, 79000, memo), prefix+'5405790005802VN62220818LGA1234567890123456304B9E3');
  assert.equal(payload(receiver, 89000, memo), prefix+'5405890005802VN62220818LGA12345678901234563043485');
});

test('free plans and malformed transfer details cannot generate a payment QR', () => {
  for (const amount of [0, -1, 79000.1, '79000']) assert.throws(() => payload(receiver, amount, memo));
  assert.throws(() => payload(receiver, 79000, 'missing'));
  assert.throws(() => payload({...receiver, bin:'Lio'}, 79000, memo));
  assert.throws(() => payload({...receiver, accountNumber:''}, 79000, memo));
});
