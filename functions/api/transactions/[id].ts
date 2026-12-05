const round2 = (n: number) => Math.round(n * 100) / 100;

export const onRequestPut: PagesFunction<{ DB: D1Database }> = async ({ request, env, params, data }) => {
  const userId = (data as any).userId;
  const id = params.id;
  const b = await request.json<any>();

  const current = await env.DB.prepare('SELECT paid, paid_amount FROM transactions WHERE id=? AND user_id=?')
    .bind(id, userId).first<{ paid: number; paid_amount: number }>();
  if (!current) return Response.json({ error: 'Transação não encontrada' }, { status: 404 });

  const amount = Number(b.amount);
  // Quanto já foi pago: marcar como paga quita tudo; desmarcar zera se estava quitada; senão mantém o parcial
  let paidAmount = current.paid_amount || 0;
  if (b.type === 'income' || b.paid === true) paidAmount = amount;
  else if (b.paid === false && current.paid) paidAmount = 0;
  paidAmount = round2(Math.max(0, paidAmount));
  const fullyPaid = paidAmount >= amount - 0.001;
  if (fullyPaid) paidAmount = amount;

  await env.DB.prepare(`
    UPDATE transactions SET category_id=?, description=?, amount=?, type=?, date=?, paid=?, paid_amount=? WHERE id=? AND user_id=?
  `).bind(b.category_id || null, b.description, amount, b.type, b.date, fullyPaid ? 1 : 0, paidAmount, id, userId).run();
  return Response.json({ ok: true });
};

// Quita / desfaz o pagamento de uma despesa ({ paid }) ou registra um pagamento parcial ({ pay: valor })
export const onRequestPatch: PagesFunction<{ DB: D1Database }> = async ({ request, env, params, data }) => {
  const userId = (data as any).userId;
  const b = await request.json<any>();

  const tx = await env.DB.prepare('SELECT amount, paid_amount, type FROM transactions WHERE id=? AND user_id=?')
    .bind(params.id, userId).first<{ amount: number; paid_amount: number; type: string }>();
  if (!tx) return Response.json({ error: 'Transação não encontrada' }, { status: 404 });
  if (tx.type !== 'expense') return Response.json({ error: 'Só despesas têm status de pagamento' }, { status: 400 });

  let paidAmount: number;
  if (b.pay !== undefined) {
    const pay = round2(Number(b.pay));
    if (!(pay > 0)) return Response.json({ error: 'Informe um valor maior que zero' }, { status: 400 });
    paidAmount = round2(Math.min(tx.amount, (tx.paid_amount || 0) + pay));
  } else {
    paidAmount = b.paid ? tx.amount : 0;
  }
  const fullyPaid = paidAmount >= tx.amount - 0.001;
  if (fullyPaid) paidAmount = tx.amount;

  await env.DB.prepare('UPDATE transactions SET paid=?, paid_amount=? WHERE id=? AND user_id=?')
    .bind(fullyPaid ? 1 : 0, paidAmount, params.id, userId).run();
  return Response.json({ ok: true, paid: fullyPaid, paid_amount: paidAmount });
};

export const onRequestDelete: PagesFunction<{ DB: D1Database }> = async ({ env, params, data }) => {
  const userId = (data as any).userId;
  await env.DB.prepare('DELETE FROM transactions WHERE id=? AND user_id=?').bind(params.id, userId).run();
  return Response.json({ ok: true });
};