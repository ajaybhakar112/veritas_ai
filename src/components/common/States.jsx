export function Loading({ text = 'Loading...' }) {
  return (
    <div className="empty" role="status">
      <div className="spinner" />
      <p>{text}</p>
    </div>
  )
}

export function Empty({ text = 'Nothing to show yet.', children }) {
  return (
    <div className="empty">
      <p>{text}</p>
      {children}
    </div>
  )
}

export function ErrorState({ text = 'Something went wrong.', onRetry }) {
  return (
    <div className="empty" role="alert">
      <p className="error-text">{text}</p>
      {onRetry && <button className="btn btn-ghost" onClick={onRetry}>Try again</button>}
    </div>
  )
}