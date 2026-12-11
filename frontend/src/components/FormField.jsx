// components/FormField.jsx - label + input + error message in one place
export default function FormField({ label, error, required, children, className = '', htmlFor }) {
  return (
    <div className={className}>
      {label && (
        <label className="label" htmlFor={htmlFor}>
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      {children}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
