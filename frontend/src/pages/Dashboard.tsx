import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { BottomNav } from '../components/BottomNav';
import { PageHeader } from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../lib/api';
import { formatEuro, getRecentExpenses, type Expense } from '../services/expenses';
import styles from './Dashboard.module.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const [recent, setRecent] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    getRecentExpenses()
      .then((data) => !cancelled && setRecent(data))
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className={styles.page}>
      <PageHeader title={`Greetings ${user?.username}!`} hint="What are we splitting today?" />

      <main className={styles.content}>
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Recent Activity</h2>

          {loading ? (
            <p className={styles.emptyText}>Loading...</p>
          ) : error ? (
            <p className={styles.emptyText}>{error}</p>
          ) : recent.length === 0 ? (
            <p className={styles.emptyText}>No expenses yet. Create your first one!</p>
          ) : (
            recent.map((expense) => (
              <Link
                key={expense.id}
                to={`/expenses/${expense.id}`}
                className={styles.activityRow}
              >
                <div className={styles.activityInfo}>
                  <p className={styles.activityTitle}>{expense.title}</p>
                  <p className={styles.activityDate}>
                    Added expense · {expense.createdAt.toLocaleDateString()}
                  </p>
                </div>

                <span className={styles.activityAmount}>{formatEuro(expense.amount)}</span>
              </Link>
            ))
          )}
        </section>

        <Link to="/expenses/new" className={styles.button}>
          + Create Expense
        </Link>
      </main>

      <BottomNav />
    </div>
  );
}
