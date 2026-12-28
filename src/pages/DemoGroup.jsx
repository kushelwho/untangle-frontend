import { Link } from 'react-router-dom';
import { ApiContext } from '../api/ApiContext';
import { DEMO_GROUP_ID, DEMO_USER_ID, demoApi } from '../api/demo';
import { useAuth } from '../context/AuthContext';
import { GroupView } from './GroupDetail';

export default function DemoGroup() {
  const { isAuthenticated } = useAuth();

  return (
    <ApiContext.Provider value={demoApi}>
      <GroupView
        groupId={DEMO_GROUP_ID}
        currentUserId={DEMO_USER_ID}
        demo
        notice={(
          <aside className="demo-note" aria-label="About this demo">
            <p>
              <strong>This is just a sample group.</strong> Add members, expenses and payments to try it out.
              Nothing is saved, and it resets when you refresh.
            </p>
            {!isAuthenticated && (
              <Link className="btn btn-ink" to="/" state={{ mode: 'signup' }}>Create an account</Link>
            )}
          </aside>
        )}
      />
    </ApiContext.Provider>
  );
}
