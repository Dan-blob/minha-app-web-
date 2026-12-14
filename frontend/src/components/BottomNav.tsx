import { NavLink } from 'react-router-dom';

import homeIcon from '../assets/images/home.png';
import moneyBagIcon from '../assets/images/money-bag.png';
import styles from './BottomNav.module.css';

// A barra de baixo (Home / My Expenses), que se repetia em três ecrãs.
export function BottomNav() {
  return (
    <nav className={styles.bar}>
      <NavLink
        to="/dashboard"
        className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
      >
        <img src={homeIcon} alt="" width={25} height={25} />
        <span className={styles.label}>Home</span>
      </NavLink>

      <NavLink
        to="/expenses"
        end
        className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
      >
        <img src={moneyBagIcon} alt="" width={28} height={28} />
        <span className={styles.label}>My Expenses</span>
      </NavLink>
    </nav>
  );
}
