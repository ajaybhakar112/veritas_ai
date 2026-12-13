import { models } from '../../data/mockModels.js'

export default function ModelSelect({ value, onChange }) {
  return (
    <label>Model
      <select className="field" value={value} onChange={(e) => onChange(e.target.value)}>
        {models.map((m) => <option key={m}>{m}</option>)}
      </select>
    </label>
  )
}