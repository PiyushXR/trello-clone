import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { userApi } from '../../api/user.api';
import { useDebounce } from '../../hooks/useDebounce';
import { useClickOutside } from '../../hooks/useClickOutside';
import Avatar from '../ui/Avatar';
import Spinner from '../ui/Spinner';

/**
 * Searches users by email (used to invite members to a workspace/board
 * or assign a task). Calling `onSelect` clears the query automatically.
 */
const UserSearchInput = ({ onSelect, placeholder = 'Search by email…', excludeIds = [] }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef(null);
  const debouncedQuery = useDebounce(query, 350);

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      return;
    }

    let isCancelled = false;
    setIsLoading(true);

    userApi
      .searchUsers(debouncedQuery.trim())
      .then(({ data }) => {
        if (isCancelled) return;
        setResults(data.data.users.filter((u) => !excludeIds.includes(u._id)));
        setIsOpen(true);
      })
      .catch(() => {
        if (!isCancelled) setResults([]);
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  const handleSelect = (user) => {
    onSelect(user);
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          className="input-field pl-9 pr-8"
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <Spinner size="sm" />
          </div>
        )}
        {!isLoading && query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-300 hover:text-ink-500"
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {isOpen && results.length > 0 && (
        <ul className="absolute z-30 mt-1.5 w-full max-h-64 overflow-y-auto rounded-lg border border-paper-300 bg-paper-50 shadow-card-hover animate-scale-in origin-top">
          {results.map((user) => (
            <li key={user._id}>
              <button
                type="button"
                onClick={() => handleSelect(user)}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-paper-100"
              >
                <Avatar user={user} size="xs" />
                <span className="min-w-0">
                  <span className="block truncate text-ink-700 font-medium">{user.name}</span>
                  <span className="block truncate text-xs text-ink-300">{user.email}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {isOpen && !isLoading && debouncedQuery && results.length === 0 && (
        <div className="absolute z-30 mt-1.5 w-full rounded-lg border border-paper-300 bg-paper-50 px-3 py-2.5 text-sm text-ink-300 shadow-card-hover">
          No users found
        </div>
      )}
    </div>
  );
};

export default UserSearchInput;
