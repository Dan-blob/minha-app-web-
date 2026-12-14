import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import moneyBagIcon from '../assets/images/money-bag.png';
import { BackButton } from '../components/BackButton';
import { IconInput } from '../components/IconInput';
import { errorMessage } from '../lib/api';
import { addExpense } from '../services/expenses';
import styles from './Form.module.css';

export default function CreateExpensePage() {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  async function handleAddExpense(event: FormEvent) {
    event.preventDefault();

    const value = parseFloat(amount.replace(',', '.'));

    if (!title.trim()) {
      setError('Enter a description!');
      return;
    }

    if (isNaN(value) || value <= 0) {
      setError('Enter a valid amount!');
      return;
    }

    if (value > 100000) {
      setError('Enter an amount of 100,000€ or less!');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await addExpense(title.trim(), value);
      navigate(-1);
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <BackButton />

      <div className={styles.header}>
        <h1 className={styles.title}>New Expense</h1>
        <p className={styles.subtitle}>
          Add what you spent and it will show up on your dashboard!
        </p>
      </div>

      <form className={styles.form} onSubmit={handleAddExpense}>
        <IconInput
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setError('');
          }}
          placeholder="Description (e.g. Dinner)"
        />

        <IconInput
          icon={moneyBagIcon}
          inputMode="decimal"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value);
            setError('');
          }}
          placeholder="Amount"
        />

        {error !== '' && <p className={styles.error}>{error}</p>}

        <button type="submit" className={styles.button} disabled={submitting}>
          Add Expense
        </button>
      </form>
    </main>
  );
}
