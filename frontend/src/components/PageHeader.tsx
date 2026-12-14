import { useAuth } from '../context/AuthContext';
import styles from './PageHeader.module.css';

type Props = {
  title: string;
  hint: string;
};

// Cabeçalho verde das páginas de gestão, com o utilizador autenticado e o botão de sair.
export function PageHeader({ title, hint }: Props) {
  const { user, logout } = useAuth();

  return (
    <header className={styles.header}>
      <div className={styles.userBar}>
        <span className={styles.userName}>{user?.username}</span>
        <button type="button" className={styles.logout} onClick={logout}>
          Log out
        </button>
      </div>

      <h1 className={styles.title}>{title}</h1>
      <p className={styles.hint}>{hint}</p>
    </header>
  );
}
