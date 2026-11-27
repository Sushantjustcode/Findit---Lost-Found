import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import ItemCard from "../components/ItemCard";
import api from "../api/axios";

export default function Home() {
  const navigate = useNavigate();
  const [recentItems, setRecentItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const res = await api.get("/itemReport", {
          params: { limit: 6, page: 1 },
        });
        const data = res.data?.data || res.data;
        setRecentItems(data.reports || data.items || []);
      } catch {
        setRecentItems([]);
      } finally {
        setLoadingItems(false);
      }
    };
    fetchRecent();
  }, []);

  const handleSearch = (query) => {
    if (query) {
      navigate(`/browse?search=${encodeURIComponent(query)}`);
    } else {
      navigate("/browse");
    }
  };

  return (
    <div className="pb-16">
      {/* Hero Section */}
      <section className="bg-primary text-white py-14 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">
            Find what's <span className="text-accent">lost.</span>
            <br />
            Return what's <span className="text-teal-300">found.</span>
          </h1>
          <p className="text-sm sm:text-base text-gray-200 max-w-xl mx-auto mb-8">
            A friendly community platform to report missing items or
            help someone recover their belongings.
          </p>

          {/* 2 Main Action Cards */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto">
            <Link
              to="/report?type=lost"
              className="flex-1 p-5 rounded-brand bg-white/10 hover:bg-white/20 border-2 border-accent/60 hover:border-accent text-white flex flex-col items-center gap-2 transition-all shadow-brand hover:-translate-y-0.5"
            >
              <i className="fa-solid fa-circle-question text-3xl text-accent"></i>
              <span className="text-base font-bold text-accent">
                I Lost Something
              </span>
              <span className="text-xs text-gray-200">
                Post a lost item report
              </span>
            </Link>

            <Link
              to="/report?type=found"
              className="flex-1 p-5 rounded-brand bg-white/10 hover:bg-white/20 border-2 border-secondary/60 hover:border-secondary text-white flex flex-col items-center gap-2 transition-all shadow-brand hover:-translate-y-0.5"
            >
              <i className="fa-solid fa-hand-holding-heart text-3xl text-teal-300"></i>
              <span className="text-base font-bold text-teal-300">
                I Found Something
              </span>
              <span className="text-xs text-gray-200">
                Help return it to owner
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Search Bar Section */}
      <div className="max-w-4xl mx-auto px-4 -mt-6">
        <SearchBar
          onSearch={handleSearch}
          placeholder="Search items by name, description, place..."
        />
      </div>

      {/* Recent Items Section */}
      <div className="max-w-6xl mx-auto px-4 mt-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-primary">
              Recent Reports
            </h2>
            <p className="text-xs sm:text-sm text-brandMuted">
              Latest items reported by the community
            </p>
          </div>
          <Link
            to="/browse"
            className="text-xs sm:text-sm font-semibold text-secondary hover:text-secondary-hover flex items-center gap-1.5"
          >
            <span>View All</span>
            <i className="fa-solid fa-arrow-right text-xs"></i>
          </Link>
        </div>

        {loadingItems ? (
          <div className="py-16 flex justify-center">
            <div className="w-8 h-8 border-4 border-secondary/20 border-t-secondary rounded-full animate-spin" />
          </div>
        ) : recentItems.length === 0 ? (
          <div className="bg-surface rounded-brand border border-brandBorder p-10 text-center shadow-brand">
            <i className="fa-regular fa-folder-open text-4xl text-brandMuted"></i>
            <h3 className="mt-3 font-bold text-base text-primary">
              No reports yet
            </h3>
            <p className="text-xs text-brandMuted mt-1">
              Be the first to report a lost or found item!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentItems.map((report) => (
              <ItemCard key={report._id} report={report} />
            ))}
          </div>
        )}

        {/* How It Works Section */}
        <div className="mt-14 bg-surface rounded-brand border border-brandBorder p-6 sm:p-8 shadow-brand">
          <h3 className="text-center font-bold text-lg text-primary mb-2">
            How It Works
          </h3>
          <p className="text-center text-xs text-brandMuted max-w-md mx-auto mb-6">
            Four simple steps to reunite people with their items
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {[
              {
                icon: "fa-solid fa-file-pen",
                step: "1. Report",
                desc: "Submit item details and photos",
              },
              {
                icon: "fa-solid fa-magnifying-glass",
                step: "2. Search",
                desc: "Browse or filter matching reports",
              },
              {
                icon: "fa-solid fa-comments",
                step: "3. Contact",
                desc: "Connect with the finder or owner",
              },
              {
                icon: "fa-solid fa-circle-check",
                step: "4. Reunite",
                desc: "Verify identity and return item",
              },
            ].map((s) => (
              <div
                key={s.step}
                className="p-3 rounded-lg bg-mintBg border border-brandBorder/60"
              >
                <i className={`${s.icon} text-2xl text-secondary mb-1`}></i>
                <h4 className="mt-2 text-xs font-bold text-primary">
                  {s.step}
                </h4>
                <p className="mt-1 text-[11px] text-brandMuted">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
