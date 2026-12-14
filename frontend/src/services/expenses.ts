import { apiFetch } from '../lib/api';

export type Expense = {
  id: number;
  title: string;
  amount: number;
  createdAt: Date;
};

// Entidade relacionada (1:N): quanto cada pessoa deve de uma despesa.
export type Share = {
  id: number;
  expenseId: number;
  personName: string;
  amount: number;
  paid: boolean;
};

type ApiExpense = { id: number; title: string; amount: number; created_at: string };
type ApiShare = { id: number; expense_id: number; person_name: string; amount: number; paid: boolean };

const toExpense = (e: ApiExpense): Expense => ({
  id: e.id,
  title: e.title,
  amount: e.amount,
  createdAt: new Date(e.created_at),
});

const toShare = (s: ApiShare): Share => ({
  id: s.id,
  expenseId: s.expense_id,
  personName: s.person_name,
  amount: s.amount,
  paid: s.paid,
});

// ---------- Despesas ----------

export async function getAllExpenses(): Promise<Expense[]> {
  return (await apiFetch<ApiExpense[]>('/expenses')).map(toExpense);
}

export async function getRecentExpenses(count = 3): Promise<Expense[]> {
  return (await apiFetch<ApiExpense[]>(`/expenses?limit=${count}`)).map(toExpense);
}

export async function getExpenseById(id: string | number): Promise<Expense> {
  return toExpense(await apiFetch<ApiExpense>(`/expenses/${id}`));
}

export async function addExpense(title: string, amount: number): Promise<Expense> {
  return toExpense(await apiFetch<ApiExpense>('/expenses', { method: 'POST', body: { title, amount } }));
}

export async function updateExpense(id: string | number, title: string, amount: number): Promise<Expense> {
  return toExpense(await apiFetch<ApiExpense>(`/expenses/${id}`, { method: 'PUT', body: { title, amount } }));
}

export async function deleteExpense(id: string | number): Promise<void> {
  await apiFetch<void>(`/expenses/${id}`, { method: 'DELETE' });
}

// ---------- Partilhas de uma despesa ----------

export async function getShares(expenseId: string | number): Promise<Share[]> {
  return (await apiFetch<ApiShare[]>(`/expenses/${expenseId}/shares`)).map(toShare);
}

export async function addShare(expenseId: string | number, personName: string, amount: number): Promise<Share> {
  return toShare(
    await apiFetch<ApiShare>(`/expenses/${expenseId}/shares`, {
      method: 'POST',
      body: { person_name: personName, amount },
    }),
  );
}

export async function setSharePaid(expenseId: string | number, shareId: number, paid: boolean): Promise<void> {
  await apiFetch(`/expenses/${expenseId}/shares/${shareId}`, { method: 'PATCH', body: { paid } });
}

export function formatEuro(value: number): string {
  const [whole, decimals] = value.toFixed(2).split('.');
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return decimals === '00' ? `${withCommas}€` : `${withCommas}.${decimals}€`;
}
