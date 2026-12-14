import { useNavigate } from 'react-router-dom';

import arrowExit from '../assets/images/arrowexit.png';
import styles from './BackButton.module.css';

type Props = {
  // Se indicares "to", vai para essa página; senão volta à anterior (goBack).
  to?: string;
};

export function BackButton({ to }: Props) {
  const navigate = useNavigate();

  function handleClick() {
    if (to) {
      navigate(to);
    } else {
      navigate(-1);
    }
  }

  return (
    <button type="button" className={styles.button} onClick={handleClick} aria-label="Back">
      <img src={arrowExit} alt="" width={20} height={20} />
    </button>
  );
}
