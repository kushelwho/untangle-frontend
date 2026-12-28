import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogoMark } from './Icon';

export default function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  function handleLogout() {
    logout();
    navigate('/');
  }

  // Signed out, the login page carries its own logo; only the demo needs a header
  if (!isAuthenticated && pathname !== '/demo') return null;

  return (
    <header className="header">
      <div className="header-inner">
        <Link className="logo" to={isAuthenticated ? '/dashboard' : '/'}><LogoMark />untangle</Link>
        <div className="header-user">
          {isAuthenticated ? (
            <>
              <span className="header-name">{user?.name}</span>
              <button className="btn btn-quiet" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <Link className="btn btn-quiet" to="/">Log in</Link>
          )}
        </div>
      </div>
    </header>
  );
}
