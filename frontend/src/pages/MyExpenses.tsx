import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { BottomNav } from '../components/BottomNav';
import { PageHeader } from '../components/PageHeader';
import { errorMessage } from '../lib/api';
import { formatEuro, getAllExpenses, type Expense } from '../services/expenses';
import styles from './MyExpenses.module.css';

const PERIODS = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: 'all', label: 'All' },
];

export default function MyExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    getAllExpenses()
      .then((data) => !cancelled && setExpenses(data))
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, []);

  const [period, setPeriod] = useState('30');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');

  function filterExpenses() {
    let filtered = expenses;

    // Filtro de data
    if (period !== 'all') {
      const days = Number(period);
      const currentDate = new Date();
      currentDate.setDate(currentDate.getDate() - days);

      filtered = filtered.filter((expense) => expense.createdAt >= currentDate);
    }

    // Filtro mínimo
    if (minAmount !== '') {
      const min = Number(minAmount.replace(',', '.'));
      filtered = filtered.filter((expense) => expense.amount >= min);
    }

    // Filtro máximo
    if (maxAmount !== '') {
      const max = Number(maxAmount.replace(',', '.'));
      filtered = filtered.filter((expense) => expense.amount <= max);
    }

    return filtered;
  }

  const filteredExpenses = filterExpenses();
  let total = 0;

  filteredExpenses.forEach((expense) => {
    total += expense.amount;
  });

  function clearFilters() {
    setPeriod('30');
    setMinAmount('');
    setMaxAmount('');
  }

  return (
    <div className={styles.page}>
      <PageHeader title="My Expenses" hint="Track and filter your expenses" />

      {/* -------------------------------- Filtros -------------------------------- */}

      <main className={styles.content}>
        <section className={styles.totalCard}>
          <p className={styles.totalLabel}>Filtered Total</p>
          <p className={styles.totalAmount}>{formatEuro(total)}</p>
          <p className={styles.totalCount}>{filteredExpenses.length} expense(s)</p>
        </section>

        <h2 className={styles.sectionTitle}>Time period</h2>

        <div className={styles.filterRow}>
          {PERIODS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`${styles.filterButton} ${period === option.value ? styles.filterButtonActive : ''}`}
              onClick={() => setPeriod(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <h2 className={styles.sectionTitle}>Amount (€)</h2>

        <div className={styles.amountFilterRow}>
          <input
            className={styles.amountInput}
            placeholder="Minimum €"
            inputMode="decimal"
            value={minAmount}
            onChange={(event) => setMinAmount(event.target.value)}
          />

          <input
            className={styles.amountInput}
            placeholder="Maximum €"
            inputMode="decimal"
            value={maxAmount}
            onChange={(event) => setMaxAmount(event.target.value)}
          />
        </div>

        <button type="button" className={styles.clearButton} onClick={clearFilters}>
          Clear filters
        </button>

        {/* -------------------------------- Lista de Despesas -------------------------------- */}

        {loading ? (
          <p className={styles.emptyText}>Loading...</p>
        ) : error ? (
          <p className={styles.emptyText}>{error}</p>
        ) : filteredExpenses.length === 0 ? (
          <p className={styles.emptyText}>No expenses match your filters.</p>
        ) : (
          <ul className={styles.list}>
            {filteredExpenses.map((item) => (
              <li key={item.id}>
                <Link to={`/expenses/${item.id}`} className={styles.expenseRow}>
                  <div className={styles.expenseInfo}>
                    <p className={styles.expenseTitle}>{item.title}</p>
                    <p className={styles.expenseDate}>
                      Added expense · {item.createdAt.toLocaleDateString()}
                    </p>
                  </div>

                  <span className={styles.expenseAmount}>{formatEuro(item.amount)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
