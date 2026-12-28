import { useId } from 'react';

/** Label + control. `children` receives the id to put on the control. */
export default function Field({ label, hint, children }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children(id)}
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}

export function AmountInput({ id, large, unit = '₹', ...props }) {
  return (
    <span className={`amount-input ${large ? 'amount-input-lg' : ''} ${unit === '%' ? 'unit-after' : ''}`}>
      <span className="amount-unit" aria-hidden="true">{unit}</span>
      <input id={id} className="input" type="number" inputMode="decimal" step="0.01" placeholder={unit === '%' ? '0' : '0.00'} {...props} />
    </span>
  );
}

export function FormError({ children }) {
  return children ? <p className="notice notice-error" role="alert">{children}</p> : null;
}

export function SubmitButton({ busy, busyLabel, disabled, children }) {
  return (
    <button className="btn btn-primary btn-block" type="submit" disabled={busy || disabled}>
      {busy ? busyLabel : children}
    </button>
  );
}
