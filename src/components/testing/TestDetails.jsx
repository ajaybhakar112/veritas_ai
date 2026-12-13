import { useEffect, useRef } from 'react'
import { criteriaText } from '../../services/benchmarkService.js'

export default function TestDetails({ test, onClose }) {
  const ref = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])

  const fields = [
    ['Test ID', test.id], ['Input prompt', test.prompt], ['Expected behaviour', test.expected],
    ['Evaluation criteria', criteriaText(test)], ['Actual output', test.output || 'Not run yet'],
    ['Result', test.confirmed || test.result || 'Not run yet'],
    ['Timestamp', test.timestamp ? new Date(test.timestamp).toLocaleString() : 'Not run yet'],
  ]

  return (
    <dialog ref={ref} className="modal" onClose={onClose}>
      <dl>{fields.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <button className="btn btn-ghost" onClick={() => ref.current.close()}>Close</button>
    </dialog>
  )
}