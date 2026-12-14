require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const expenseRoutes = require('./routes/expenses');

if (!process.env.JWT_SECRET) {
  console.error('Falta JWT_SECRET no ficheiro .env (ver .env.example).');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/ping', (req, res) => res.json({ ok: true, message: 'pong' }));
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);

app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found.' }));

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => console.log(`API a correr em http://localhost:${port}`));
