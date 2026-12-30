const test = require('node:test');
const assert = require('node:assert/strict');
const { summarize } = require('./logic');

// Test 1: Typical case with multiple items
test('summarize with multiple items', () => {
  const menu = [
    { name: 'Taco', price: 15.0 },
    { name: 'Burrito', price: 25.0 },
    { name: 'Quesadilla', price: 18.0 },
  ];

  const cart = [2, 1, 0]; // 2 tacos, 1 burrito, 0 quesadillas

  const result = summarize(menu, cart);
  assert.equal(result.count, 3);
  assert.equal(result.total, 55.0); // 2*15 + 1*25 = 55
  assert.equal(result.rows.length, 2); // Only 2 items with qty > 0
});

// Test 2: Empty cart
test('summarize with empty cart', () => {
  const menu = [
    { name: 'Taco', price: 15.0 },
    { name: 'Burrito', price: 25.0 },
  ];

  const cart = [0, 0]; // No items

  const result = summarize(menu, cart);
  assert.equal(result.count, 0);
  assert.equal(result.total, 0);
  assert.equal(result.rows.length, 0);
});

// Test 3: Edge case with large quantities
test('summarize with large quantities', () => {
  const menu = [{ name: 'Taco', price: 15.0 }];

  const cart = [100]; // 100 tacos

  const result = summarize(menu, cart);
  assert.equal(result.count, 100);
  assert.equal(result.total, 1500.0); // 100 * 15
  assert.equal(result.rows.length, 1);
});

// Test 4: Edge case with zero-priced items
test('summarize with zero-priced items', () => {
  const menu = [
    { name: 'Free Taco', price: 0.0 },
    { name: 'Regular Taco', price: 15.0 },
  ];

  const cart = [5, 2]; // 5 free tacos, 2 regular tacos

  const result = summarize(menu, cart);
  assert.equal(result.count, 7); // 5 + 2
  assert.equal(result.total, 30.0); // 2 * 15 = 30
  assert.equal(result.rows.length, 2); // Both items included
});
