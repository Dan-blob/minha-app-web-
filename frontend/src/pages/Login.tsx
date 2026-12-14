import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import keyIcon from '../assets/images/key.png';
import userIcon from '../assets/images/user.png';
import { BackButton } from '../components/BackButton';
import { IconInput } from '../components/IconInput';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../lib/api';
import styles from './Form.module.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // Se veio de uma página privada, volta para lá depois do login.
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  async function handleSignIn(event: FormEvent) {
    event.preventDefault();

    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await login(trimmedEmail, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <BackButton to="/" />

      <div className={styles.header}>
        <h1 className={styles.title}>Welcome Back</h1>
        <p className={styles.subtitle}>
          Sign back in to get access into your account!
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSignIn}>
        <IconInput
          icon={userIcon}
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError('');
          }}
          placeholder="Email"
          autoCapitalize="none"
          autoComplete="email"
        />

        <IconInput
          icon={keyIcon}
          type="password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (error) setError('');
          }}
          placeholder="Password"
          autoComplete="current-password"
        />

        {error && <p className={styles.error}>{error}</p>}

        <button type="submit" className={styles.button} disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log In'}
        </button>
      </form>

      <p className={styles.footer}>
        Don't have an account yet?{' '}
        <Link to="/signup" className={styles.link}>
          Sign Up
        </Link>
      </p>
    </main>
  );
}
