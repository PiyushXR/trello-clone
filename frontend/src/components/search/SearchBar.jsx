import { Search, X } from 'lucide-react';

/**
 * Simple controlled search input used for client-side filtering of
 * lists already loaded into memory (boards, workspaces). For
 * server-side user lookup, see UserSearchInput instead.
 */
const SearchBar = ({ value, onChange, placeholder = 'Search…', className = '' }) => (
  <div className={`relative ${className}`}>
    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="input-field pl-9 pr-8"
      aria-label={placeholder}
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange('')}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-300 hover:text-ink-500"
        aria-label="Clear search"
      >
        <X size={15} />
      </button>
    )}
  </div>
);

export default SearchBar;
