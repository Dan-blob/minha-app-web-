import { Link, useNavigate } from 'react-router-dom';

import appleIcon from '../assets/images/Apple.png';
import facebookIcon from '../assets/images/Facebook.png';
import googleIcon from '../assets/images/Google.png';
import logo from '../assets/images/logo.png';
import styles from './Welcome.module.css';

export default function WelcomePage() {
  const navigate = useNavigate();

  function handleSocialLogin(provider: string) {
    console.log(`Continue with ${provider}`);
  }

  const socialProviders = [
    { name: 'Google', icon: googleIcon },
    { name: 'Facebook', icon: facebookIcon },
    { name: 'Apple', icon: appleIcon },
  ];

  return (
    <main className={styles.page}>
      <img src={logo} alt="minha-app" className={styles.logo} />

      <p className={styles.subtitle}>
        Start splitting bills, track expenses, and settle up with friends!
      </p>

      <button
        type="button"
        className={styles.primaryButton}
        onClick={() => navigate('/signup')}
      >
        Get Started!
      </button>

      <div className={styles.dividerRow}>
        <div className={styles.dividerLine} />
        <span className={styles.dividerText}>Or</span>
        <div className={styles.dividerLine} />
      </div>

      {socialProviders.map((provider) => (
        <button
          key={provider.name}
          type="button"
          className={styles.socialButton}
          onClick={() => handleSocialLogin(provider.name)}
        >
          <img src={provider.icon} alt="" className={styles.socialIcon} />
          Continue with {provider.name}
        </button>
      ))}

      <p className={styles.footer}>
        Already have an account?{' '}
        <Link to="/login" className={styles.link}>
          Sign In
        </Link>
      </p>
    </main>
  );
}
