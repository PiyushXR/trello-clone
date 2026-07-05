/**
 * Thin wrapper that pairs a label + input + error message, designed to
 * be spread with react-hook-form's `register()` return value.
 *
 * Usage:
 *   <FormField label="Email" error={errors.email?.message}>
 *     <input className="input-field" type="email" {...register('email')} />
 *   </FormField>
 */
const FormField = ({ label, htmlFor, error, hint, children, required }) => (
  <div>
    {label && (
      <label htmlFor={htmlFor} className="input-label">
        {label} {required && <span className="text-coral-500">*</span>}
      </label>
    )}
    {children}
    {error && <p className="input-error">{error}</p>}
    {!error && hint && <p className="text-xs text-ink-300 mt-1">{hint}</p>}
  </div>
);

export default FormField;
