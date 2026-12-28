import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogoMark } from './Icon';

export default function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  if (!isAuthenticated) return null;

  return (
    <header className="header">
      <div className="header-inner">
        <Link className="logo" to="/dashboard"><LogoMark />untangle</Link>
        <div className="header-user">
          <span className="header-name">{user?.name}</span>
          <button className="btn btn-quiet" onClick={handleLogout}>Log out</button>
        </div>
      </div>
    </header>
  );
}
