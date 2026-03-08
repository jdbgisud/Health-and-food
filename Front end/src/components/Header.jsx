import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import './Header.css';

const LogoIcon = () => (
  <svg width="53" height="53" viewBox="0 0 53 53" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="53" height="53" rx="8" fill="url(#logo-gradient)" />
    <defs>
      <linearGradient id="logo-gradient" x1="0" y1="0" x2="53" y2="53" gradientUnits="userSpaceOnUse">
        <stop stopColor="#00A6FF" />
        <stop offset="0.5" stopColor="#7B00FF" />
        <stop offset="1" stopColor="#FF0090" />
      </linearGradient>
    </defs>
  </svg>
);

const CartIcon = () => (
  <svg width="48" height="40" viewBox="0 0 48 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 14V10C14 4.477 18.477 0 24 0s10 4.477 10 10v4h6l2 20H4l2-20h8z" fill="currentColor" />
  </svg>
);

function CartBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const { items } = await import('../api/shop').then((m) => m.shopApi.getCart());
        setCount(items?.length ?? 0);
      } catch {
        setCount(0);
      }
    };
    if (localStorage.getItem('token')) fetchCount();
  }, []);

  useEffect(() => {
    const onUpdate = () => {
      import('../api/shop').then((m) =>
        m.shopApi.getCart().then(({ items }) => setCount(items?.length ?? 0))
      );
    };
    window.addEventListener('cartUpdated', onUpdate);
    return () => window.removeEventListener('cartUpdated', onUpdate);
  }, []);

  if (count === 0) return null;
  return <span className="header__cart-badge">{count}</span>;
}

export default function Header() {
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem('token');
  const [userRole, setUserRole] = useState(() => localStorage.getItem('userRole'));

  useEffect(() => {
    if (isLoggedIn && !userRole) {
      authApi.getProfile().then(({ user }) => {
        if (user?.role) {
          localStorage.setItem('userRole', user.role);
          setUserRole(user.role);
        }
      }).catch(() => {});
    }
  }, [isLoggedIn, userRole]);

  useEffect(() => {
    const onRoleUpdate = () => setUserRole(localStorage.getItem('userRole'));
    window.addEventListener('userRoleUpdated', onRoleUpdate);
    return () => window.removeEventListener('userRoleUpdated', onRoleUpdate);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    setUserRole(null);
    navigate('/login', { replace: true });
  };

  const isAdmin = userRole === 'admin';

  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="header__logo">
          <LogoIcon />
          <span className="header__brand">Calorie Tracker Pro</span>
        </Link>
        <nav className="header__nav">
          <NavLink to="/" className={({ isActive }) => `header__nav-link ${isActive ? 'header__nav-link--active' : ''}`}>
            Главная
          </NavLink>
          {isAdmin ? (
            <>
              <NavLink to="/products" className={({ isActive }) => `header__nav-link ${isActive ? 'header__nav-link--active' : ''}`}>
                Товары
              </NavLink>
              <NavLink to="/orders" className={({ isActive }) => `header__nav-link ${isActive ? 'header__nav-link--active' : ''}`}>
                Заказы
              </NavLink>
              <NavLink to="/users" className={({ isActive }) => `header__nav-link ${isActive ? 'header__nav-link--active' : ''}`}>
                Пользователи
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/shop" className={({ isActive }) => `header__nav-link ${isActive ? 'header__nav-link--active' : ''}`}>
                Покупка продуктов
              </NavLink>
              <NavLink to="/workouts" className={({ isActive }) => `header__nav-link ${isActive ? 'header__nav-link--active' : ''}`}>
                Тренировки
              </NavLink>
            </>
          )}
        </nav>
        <div className="header__actions">
          {isLoggedIn ? (
            <>
              <NavLink to="/cart" className="header__cart" aria-label="Корзина">
                <CartIcon />
                <CartBadge />
              </NavLink>
              <NavLink
                to="/profile"
                className={({ isActive }) => `header__profile-btn ${isActive ? 'header__profile-btn--active' : ''}`}
              >
                Профиль
              </NavLink>
              <button type="button" className="header__logout-btn" onClick={handleLogout}>
                Выйти
              </button>
            </>
          ) : (
            <Link to="/login" className="header__profile-btn">
              Войти
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
