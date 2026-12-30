function summarize(menu, cart) {
  const rows = menu.map((p, i) => ({ ...p, i, qty: cart[i] || 0 })).filter((r) => r.qty);
  const total = rows.reduce((sum, r) => sum + r.qty * r.price, 0);
  const count = rows.reduce((n, r) => n + r.qty, 0);

  return { rows, total, count };
}
module.exports = { summarize };
