export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="state">
      <span className="spinner" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="state state--error">
      <strong>{error?.status ? `Error ${error.status}` : 'Something went wrong'}</strong>
      <p>{error?.message}</p>
      {onRetry && (
        <button className="btn" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}

export function Empty({ label }) {
  return <div className="state">{label}</div>
}
