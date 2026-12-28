import { useEffect } from 'react';
import Icon from './Icon';

export default function Toast({ message, onDone }) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(onDone, 4000);
    return () => clearTimeout(timer);
  }, [message, onDone]);

  return (
    <div className="toast-region" role="status">
      {message && <div className="toast"><Icon name="check" />{message}</div>}
    </div>
  );
}
