import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import ItemCard from '../components/ItemCard';
import Pagination from '../components/Pagination';
import api from '../api/axios';

const STATUS_OPTIONS = ['', 'OPEN', 'UNDER_REVIEW', 'RESOLVED', 'CLOSED', 'EXPIRED'];

export default function Browse() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get('search') || '';
  const initialType = searchParams.get('type') || 'all';

  const [activeTab, setActiveTab] = useState(initialType);
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const LIMIT = 9;

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      let endpoint = '/itemReport';
      if (activeTab === 'lost') endpoint = '/itemReport/lost';
      else if (activeTab === 'found') endpoint = '/itemReport/found';

      const params = { page, limit: LIMIT };
      if (search) params.search = search;
      if (statusFilter) params.reportStatus = statusFilter;

      const res = await api.get(endpoint, { params });
      const payload = res.data?.data || res.data;

      setItems(payload.reports || payload.items || []);
      setTotalPages(payload.pagination?.totalPages || payload.totalPages || 1);
      setTotal(payload.pagination?.total || payload.total || 0);
    } catch {
      setItems([]);
      setTotalPages(1); 
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [activeTab, search, statusFilter, page]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  useEffect(() => {
    const params = {};
    if (search) params.search = search;
    if (activeTab !== 'all') params.type = activeTab;
    setSearchParams(params, { replace: true });
  }, [search, activeTab, setSearchParams]);

  const handleSearch = (q) => {
    setSearch(q);
    setPage(1);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1);
    setStatusFilter('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-primary flex items-center gap-2">
          <i className="fa-solid fa-compass text-secondary"></i>
          <span>Browse Reports</span>
        </h1>
        <p className="text-xs sm:text-sm text-brandMuted mt-1">
          {total > 0
            ? `${total} report${total !== 1 ? 's' : ''} available`
            : 'Search and filter lost & found items'}
        </p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <SearchBar
          onSearch={handleSearch}
          placeholder="Search items by keywords..."
          initialValue={search}
        />
      </div>

      {/* Filter & Tabs Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brandBorder pb-4 mb-6">
        {/* Tabs */}
        <div className="flex gap-2">
          {[
            { key: 'all', label: 'All Items', icon: 'fa-solid fa-layer-group' },
            { key: 'lost', label: 'Lost Items', icon: 'fa-solid fa-magnifying-glass' },
            { key: 'found', label: 'Found Items', icon: 'fa-solid fa-box-open' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === tab.key
                  ? 'bg-secondary text-white shadow-sm'
                  : 'bg-surface text-brandMuted border border-brandBorder hover:bg-mintBg'
              }`}
            >
              <i className={`${tab.icon} text-xs`}></i>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-brandMuted whitespace-nowrap flex items-center gap-1">
            <i className="fa-solid fa-filter text-xs"></i>
            <span>Status:</span>
          </label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 rounded-lg border border-brandBorder bg-surface text-xs font-semibold text-brandDark outline-none focus:border-secondary"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.filter(Boolean).map((s) => (
              <option key={s} value={s}>
                {s.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="w-8 h-8 border-4 border-secondary/20 border-t-secondary rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="bg-surface rounded-brand border border-brandBorder p-12 text-center shadow-brand">
          <i className="fa-regular fa-folder-open text-4xl text-brandMuted"></i>
          <h3 className="mt-3 font-bold text-base text-primary">No items found</h3>
          <p className="text-xs text-brandMuted mt-1">
            {search
              ? `No matching reports for "${search}". Try different search terms.`
              : 'No reports listed in this category.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((report) => (
              <ItemCard key={report._id} report={report} />
            ))}
          </div>

          {/* Pagination */}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
