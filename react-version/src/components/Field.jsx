import { Children, cloneElement } from 'react'

// A label + input + error message. The input gets the "invalid" style when there is an error.
export default function Field({ id, label, error, hint, children }) {
  const input = Children.only(children)
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      {cloneElement(input, {
        id,
        name: id,
        className: error ? 'invalid' : undefined,
        'aria-invalid': error ? 'true' : undefined,
        'aria-describedby': error ? id + '-error' : undefined,
      })}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && <small className="error-msg" id={id + '-error'}>{error}</small>}
    </div>
  )
}
