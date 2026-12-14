import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { BottomNav } from '../components/BottomNav';
import { PageHeader } from '../components/PageHeader';
import { errorMessage } from '../lib/api';
import {
  addShare,
  deleteExpense,
  formatEuro,
  getExpenseById,
  getShares,
  setSharePaid,
  updateExpense,
  type Expense,
  type Share,
} from '../services/expenses';
import styles from './ExpenseDetails.module.css';

export default function ExpenseDetailsPage() {
  const { expenseId = '' } = useParams();
  const navigate = useNavigate();

  const [expense, setExpense] = useState<Expense | null>(null);
  const [shares, setShares] = useState<Share[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  const [shareName, setShareName] = useState('');
  const [shareAmount, setShareAmount] = useState('');
  const [shareError, setShareError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [loadedExpense, loadedShares] = await Promise.all([
          getExpenseById(expenseId),
          getShares(expenseId),
        ]);
        if (cancelled) return;
        setExpense(loadedExpense);
        setTitle(loadedExpense.title);
        setAmount(loadedExpense.amount.toString());
        setShares(loadedShares);
      } catch {
        if (!cancelled) setExpense(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [expenseId]);

  async function handleSave(event: FormEvent) {
    event.preventDefault();

    const value = Number(amount.replace(',', '.'));

    if (title.trim() === '') {
      setError('Please enter an expense title.');
      return;
    }

    if (value <= 0 || isNaN(value)) {
      setError('Please enter a valid amount.');
      return;
    }

    try {
      await updateExpense(expenseId, title.trim(), value);
      navigate(-1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleDelete() {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;

    try {
      await deleteExpense(expenseId);
      navigate(-1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleAddShare(event: FormEvent) {
    event.preventDefault();

    const value = Number(shareAmount.replace(',', '.'));

    if (shareName.trim() === '') {
      setShareError("Please enter the person's name.");
      return;
    }

    if (value <= 0 || isNaN(value)) {
      setShareError('Please enter a valid amount.');
      return;
    }

    try {
      const created = await addShare(expenseId, shareName.trim(), value);
      setShares((current) => [...current, created]);
      setShareName('');
      setShareAmount('');
      setShareError('');
    } catch (err) {
      setShareError(errorMessage(err));
    }
  }

  async function handleTogglePaid(share: Share) {
    try {
      await setSharePaid(expenseId, share.id, !share.paid);
      setShares((current) => current.map((s) => (s.id === share.id ? { ...s, paid: !s.paid } : s)));
    } catch (err) {
      setShareError(errorMessage(err));
    }
  }

  if (loading) {
    return (
      <div className={styles.page}>
        <main className={styles.notFound}>
          <p>Loading...</p>
        </main>
      </div>
    );
  }

  if (!expense) {
    return (
      <div className={styles.page}>
        <main className={styles.notFound}>
          <p>Expense not found.</p>
          <button type="button" className={styles.backLink} onClick={() => navigate(-1)}>
            Go Back
          </button>
        </main>
      </div>
    );
  }

  const sharedTotal = shares.reduce((sum, share) => sum + share.amount, 0);

  return (
    <div className={styles.page}>
      <PageHeader title="Expense Details" hint="View or edit your expense" />

      <main className={styles.content}>
        <div className={styles.stack}>
          <form className={styles.card} onSubmit={handleSave}>
            <label className={styles.label} htmlFor="expense-title">
              Expense Title
            </label>
            <input
              id="expense-title"
              className={styles.input}
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setError('');
              }}
              placeholder="Expense title"
            />

            <label className={styles.label} htmlFor="expense-amount">
              Amount (€)
            </label>
            <input
              id="expense-amount"
              className={styles.input}
              inputMode="decimal"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                setError('');
              }}
              placeholder="0.00"
            />

            <p className={styles.label}>Created On</p>
            <p className={styles.date}>
              {expense.createdAt.toLocaleDateString()} · {expense.createdAt.toLocaleTimeString()}
            </p>

            <p className={styles.label}>Current Amount</p>
            <p className={styles.currentAmount}>{formatEuro(expense.amount)}</p>

            {error && <p className={styles.error}>{error}</p>}

            <button type="submit" className={styles.saveButton}>
              Save Changes
            </button>

            <button type="button" className={styles.deleteButton} onClick={handleDelete}>
              Delete Expense
            </button>
          </form>

          {/* ----------------- Partilhas (entidade relacionada) ----------------- */}
          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>Who owes what</h2>
            <p className={styles.sharedSummary}>
              Shared: {formatEuro(sharedTotal)} of {formatEuro(expense.amount)}
            </p>

            {shares.length === 0 ? (
              <p className={styles.date}>No shares yet. Add the first one below.</p>
            ) : (
              <ul className={styles.shareList}>
                {shares.map((share) => (
                  <li key={share.id} className={styles.shareRow}>
                    <span className={styles.shareName}>{share.personName}</span>
                    <span className={styles.shareAmount}>{formatEuro(share.amount)}</span>
                    <button
                      type="button"
                      className={share.paid ? styles.paidButton : styles.unpaidButton}
                      onClick={() => handleTogglePaid(share)}
                    >
                      {share.paid ? 'Paid' : 'Pending'}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form className={styles.shareForm} onSubmit={handleAddShare}>
              <input
                className={styles.input}
                placeholder="Person"
                value={shareName}
                onChange={(event) => {
                  setShareName(event.target.value);
                  setShareError('');
                }}
              />
              <input
                className={styles.input}
                placeholder="Amount (€)"
                inputMode="decimal"
                value={shareAmount}
                onChange={(event) => {
                  setShareAmount(event.target.value);
                  setShareError('');
                }}
              />
              {shareError && <p className={styles.error}>{shareError}</p>}
              <button type="submit" className={styles.saveButton}>
                Add Share
              </button>
            </form>
          </section>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
