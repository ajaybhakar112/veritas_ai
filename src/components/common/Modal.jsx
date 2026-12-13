import { useEffect, useRef } from 'react'
import { useUiStore } from '../../store/useUiStore.js'

function Dialog({ title, message, confirmText, onConfirm }) {
  const ref = useRef(null)
  const close = useUiStore((s) => s.close)
  useEffect(() => { ref.current.showModal() }, [])

  return (
    <dialog ref={ref} className="modal" onClose={close}>
      <h3>{title}</h3>
      <p>{message}</p>
      <div className="row" style={{ marginTop: 20, justifyContent: 'flex-end' }}>
        <button className="btn btn-ghost" onClick={() => ref.current.close()}>Cancel</button>
        <button className="btn btn-danger" onClick={() => { onConfirm(); ref.current.close() }}>{confirmText}</button>
      </div>
    </dialog>
  )
}

export default function ConfirmModal() {
  const dialog = useUiStore((s) => s.dialog)
  return dialog ? <Dialog {...dialog} /> : null
}