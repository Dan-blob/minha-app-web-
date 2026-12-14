import { Navigate, Route, Routes } from 'react-router-dom';

import { PrivateRoute } from './components/PrivateRoute';
import CreateExpensePage from './pages/CreateExpense';
import DashboardPage from './pages/Dashboard';
import ExpenseDetailsPage from './pages/ExpenseDetails';
import LoginPage from './pages/Login';
import MyExpensesPage from './pages/MyExpenses';
import SignupPage from './pages/Signup';
import WelcomePage from './pages/Welcome';

export default function App() {
  return (
    <div className="app-shell">
      <Routes>
        {/* Páginas públicas */}
        <Route path="/" element={<WelcomePage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Páginas de gestão: só com sessão iniciada */}
        <Route element={<PrivateRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/expenses" element={<MyExpensesPage />} />
          <Route path="/expenses/new" element={<CreateExpensePage />} />
          <Route path="/expenses/:expenseId" element={<ExpenseDetailsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
