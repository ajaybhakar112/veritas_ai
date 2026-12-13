export default function ClaimList({ claims, onTruth }) {
  return claims.map((c, i) => (
    <div key={i} className={`claim ${c.status.split(' ')[0]}`}>
      <strong>{c.status}</strong>
      <div>{c.text}</div>
      <small>Evidence: {c.evidence}<br />Type: {c.type} · Severity: {c.severity}</small>
      {c.kind === 'citation' && (
        <label className="row">Your manual check:
          <select className="field" value={c.truth || ''} onChange={(e) => onTruth(i, e.target.value)}>
            <option value="">Not labelled</option>
            <option value="Correct">Correct citation</option>
            <option value="Wrong">Wrong or fake</option>
          </select>
        </label>
      )}
    </div>
  ))
}