-- Minha App - Despesas partilhadas
-- Executar com:  mysql -u root -p < sql/schema.sql

CREATE DATABASE IF NOT EXISTS minha_app
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE minha_app;

DROP TABLE IF EXISTS expense_shares;
DROP TABLE IF EXISTS expenses;
DROP TABLE IF EXISTS users;

-- Utilizadores (a password é guardada como hash bcrypt)
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL,
  email         VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Entidade principal: despesas de cada utilizador
CREATE TABLE expenses (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  title      VARCHAR(120)  NOT NULL,
  amount     DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_expenses_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE
);

-- Entidade relacionada (1:N): quanto cada pessoa deve de uma despesa
CREATE TABLE expense_shares (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  expense_id  INT NOT NULL,
  person_name VARCHAR(80)   NOT NULL,
  amount      DECIMAL(10,2) NOT NULL,
  paid        TINYINT(1) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_shares_expense FOREIGN KEY (expense_id)
    REFERENCES expenses(id) ON DELETE CASCADE
);

-- ---------- Dados de exemplo ----------
-- Utilizador de teste: test@test.com / test1234
INSERT INTO users (id, username, email, password_hash) VALUES
  (1, 'Teste', 'test@test.com', '$2a$10$PWqSe1i.DRMaWDcRIH9tA.Kg0djk.m1S/EdEp./rs9YmT9pCC4.V6');

INSERT INTO expenses (id, user_id, title, amount, created_at) VALUES
  (1, 1, 'Jantar no restaurante', 60.00, NOW() - INTERVAL 1 DAY),
  (2, 1, 'Gasolina viagem ao Porto', 45.50, NOW() - INTERVAL 5 DAY),
  (3, 1, 'Compras do supermercado', 32.80, NOW() - INTERVAL 12 DAY),
  (4, 1, 'Bilhetes de cinema', 24.00, NOW() - INTERVAL 40 DAY);

INSERT INTO expense_shares (expense_id, person_name, amount, paid) VALUES
  (1, 'Ana',   20.00, 1),
  (1, 'Rui',   20.00, 0),
  (1, 'Marta', 20.00, 0),
  (2, 'Rui',   22.75, 1),
  (2, 'Ana',   22.75, 0),
  (3, 'Marta', 16.40, 0),
  (4, 'Ana',   12.00, 1),
  (4, 'Rui',   12.00, 1);
