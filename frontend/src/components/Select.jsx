import { ChevronDown } from 'lucide-react';

export default function Select({ label, value, onChange, options, required = true }) {
  return (
    <label>
      {label}
      <span className="select-wrap">
        <select value={value} onChange={onChange} required={required}>
          {options.map(item => (
            <option key={item.id} value={item.id}>
              {item.descricao || item.nome}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </span>
    </label>
  );
}
