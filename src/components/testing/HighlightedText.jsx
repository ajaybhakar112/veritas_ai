export default function HighlightedText({ text, findings, onSelect }) {
  const parts = []
  let last = 0
  findings.forEach((f) => {
    parts.push(text.slice(last, f.start))
    parts.push(
      <button key={f.start} className={`mark ${f.severity}`} onClick={() => onSelect(f)}>{f.phrase}</button>,
    )
    last = f.end
  })
  parts.push(text.slice(last))
  return <p className="response">{parts}</p>
}