import type { InputHTMLAttributes } from 'react';

import styles from './IconInput.module.css';

// O conjunto "caixa com borda + ícone + campo" repetia-se em vários ecrãs,
// por isso passou a ser um componente.
type Props = InputHTMLAttributes<HTMLInputElement> & {
  icon?: string;
};

export function IconInput({ icon, ...inputProps }: Props) {
  return (
    <label className={styles.container}>
      {icon && <img src={icon} alt="" className={styles.icon} />}
      <input className={styles.field} {...inputProps} />
    </label>
  );
}
