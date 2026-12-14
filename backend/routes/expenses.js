// Despesas (entidade principal) e partilhas (entidade relacionada, 1:N).
// Todas as rotas exigem autenticação e só acedem às despesas do utilizador autenticado.
const express = require('express');
const pool = require('../db');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

const MAX_AMOUNT = 100000;

function parseAmount(value) {
  const n = Number(String(value).replace(',', '.'));
  return Number.isFinite(n) && n > 0 && n <= MAX_AMOUNT ? Math.round(n * 100) / 100 : null;
}

// Devolve a despesa se pertencer ao utilizador, senão null.
async function findOwned(expenseId, userId) {
  const [rows] = await pool.query(
    'SELECT id, title, amount, created_at FROM expenses WHERE id = ? AND user_id = ?',
    [expenseId, userId]
  );
  return rows[0] || null;
}

// GET /api/expenses  -> lista (opcional ?limit=3)
router.get('/', async (req, res) => {
  try {
    const limit = Number(req.query.limit);
    const sql =
      'SELECT id, title, amount, created_at FROM expenses WHERE user_id = ? ORDER BY created_at DESC, id DESC' +
      (Number.isInteger(limit) && limit > 0 ? ' LIMIT ' + limit : '');
    const [rows] = await pool.query(sql, [req.user.id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// POST /api/expenses  -> criar
router.post('/', async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const amount = parseAmount(req.body.amount);

    if (!title) return res.status(400).json({ error: 'Please enter a description.' });
    if (amount === null) return res.status(400).json({ error: 'Please enter a valid amount (up to 100,000).' });

    const [result] = await pool.query(
      'INSERT INTO expenses (user_id, title, amount) VALUES (?, ?, ?)',
      [req.user.id, title, amount]
    );
    res.status(201).json(await findOwned(result.insertId, req.user.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// GET /api/expenses/:id  -> consultar
router.get('/:id', async (req, res) => {
  try {
    const expense = await findOwned(req.params.id, req.user.id);
    if (!expense) return res.status(404).json({ error: 'Expense not found.' });
    res.json(expense);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// PUT /api/expenses/:id  -> editar
router.put('/:id', async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const amount = parseAmount(req.body.amount);

    if (!title) return res.status(400).json({ error: 'Please enter a description.' });
    if (amount === null) return res.status(400).json({ error: 'Please enter a valid amount (up to 100,000).' });

    const [result] = await pool.query(
      'UPDATE expenses SET title = ?, amount = ? WHERE id = ? AND user_id = ?',
      [title, amount, req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Expense not found.' });
    res.json(await findOwned(req.params.id, req.user.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// DELETE /api/expenses/:id  -> eliminar (as partilhas apagam-se em cascata)
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM expenses WHERE id = ? AND user_id = ?', [
      req.params.id,
      req.user.id,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Expense not found.' });
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// ---------- Entidade relacionada: partilhas de uma despesa ----------

// GET /api/expenses/:id/shares
router.get('/:id/shares', async (req, res) => {
  try {
    if (!(await findOwned(req.params.id, req.user.id))) {
      return res.status(404).json({ error: 'Expense not found.' });
    }
    const [rows] = await pool.query(
      'SELECT id, expense_id, person_name, amount, paid, created_at FROM expense_shares WHERE expense_id = ? ORDER BY id',
      [req.params.id]
    );
    res.json(rows.map((r) => ({ ...r, paid: Boolean(r.paid) })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// POST /api/expenses/:id/shares
router.post('/:id/shares', async (req, res) => {
  try {
    if (!(await findOwned(req.params.id, req.user.id))) {
      return res.status(404).json({ error: 'Expense not found.' });
    }
    const personName = String(req.body.person_name || '').trim();
    const amount = parseAmount(req.body.amount);

    if (!personName) return res.status(400).json({ error: 'Please enter the name of the person.' });
    if (amount === null) return res.status(400).json({ error: 'Please enter a valid amount.' });

    const [result] = await pool.query(
      'INSERT INTO expense_shares (expense_id, person_name, amount) VALUES (?, ?, ?)',
      [req.params.id, personName, amount]
    );
    const [rows] = await pool.query(
      'SELECT id, expense_id, person_name, amount, paid, created_at FROM expense_shares WHERE id = ?',
      [result.insertId]
    );
    res.status(201).json({ ...rows[0], paid: Boolean(rows[0].paid) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// PATCH /api/expenses/:id/shares/:shareId  -> marcar como paga / não paga
router.patch('/:id/shares/:shareId', async (req, res) => {
  try {
    if (!(await findOwned(req.params.id, req.user.id))) {
      return res.status(404).json({ error: 'Expense not found.' });
    }
    const [result] = await pool.query(
      'UPDATE expense_shares SET paid = ? WHERE id = ? AND expense_id = ?',
      [req.body.paid ? 1 : 0, req.params.shareId, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Share not found.' });
    res.json({ id: Number(req.params.shareId), paid: Boolean(req.body.paid) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
