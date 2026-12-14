import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import emailIcon from '../assets/images/email.png';
import keyIcon from '../assets/images/key.png';
import userIcon from '../assets/images/user.png';
import { BackButton } from '../components/BackButton';
import { IconInput } from '../components/IconInput';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../lib/api';
import styles from './Form.module.css';

export default function SignupPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { register } = useAuth();

  // Num <form>, o Enter também submete. preventDefault() impede o browser
  // de recarregar a página, que é o comportamento normal de um formulário.
  async function handleSignup(event: FormEvent) {
    event.preventDefault();

    if (!username.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await register(username.trim(), email.trim().toLowerCase(), password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <BackButton to="/" />

      <div className={styles.header}>
        <h1 className={styles.title}>Create an Account</h1>
        <p className={styles.subtitle}>
          Sign up to start splitting bills with your friends and family!
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSignup}>
        <IconInput
          icon={userIcon}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="Username"
          autoComplete="username"
        />

        <IconInput
          icon={emailIcon}
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email"
          autoCapitalize="none"
          autoComplete="email"
        />

        <IconInput
          icon={keyIcon}
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
          autoComplete="new-password"
        />

        {error && <p className={styles.error}>{error}</p>}

        <button type="submit" className={styles.button} disabled={submitting}>
          {submitting ? 'Creating account...' : 'Signup'}
        </button>
      </form>

      <p className={styles.footer}>
        Already have an account?{' '}
        <Link to="/login" className={styles.link}>
          Sign In
        </Link>
      </p>
    </main>
  );
}
