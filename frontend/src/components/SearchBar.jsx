import { useState } from 'react';

export default function SearchBar({
  onSearch,
  placeholder = 'Search items...',
  initialValue = '',
}) {
  const [query, setQuery] = useState(initialValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query.trim());
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      onSearch(query.trim());
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-xl mx-auto flex items-center bg-surface border border-brandBorder rounded-full shadow-brand hover:shadow-brand-hover focus-within:border-secondary transition-all overflow-hidden p-1"
    >
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label="Search"
        className="flex-1 bg-transparent px-4 py-2.5 text-sm text-brandDark placeholder-brandMuted outline-none"
      />
      <button
        type="submit"
        aria-label="Search"
        className="px-5 py-2.5 bg-secondary hover:bg-secondary-hover text-white text-sm font-semibold rounded-full flex items-center gap-2 transition-colors flex-shrink-0"
      >
        <i className="fa-solid fa-magnifying-glass text-xs"></i>
        <span>Search</span>
      </button>
    </form>
  );
}
