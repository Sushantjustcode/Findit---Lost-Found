import { useState, useEffect } from "react";
import CreatableSelect from "react-select/creatable";
import api from "../api/axios";
import { toast } from "../utils/alert";

const customSelectStyles = {
  control: (base, state) => ({
    ...base,
    backgroundColor: "#FFFFFF",
    borderColor: state.isFocused ? "#0D9488" : "#e2e8f0",
    borderRadius: "0.5rem",
    padding: "2px 2px",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(13, 148, 136, 0.15)" : "none",
    "&:hover": {
      borderColor: "#0D9488",
    },
    fontSize: "0.875rem",
    cursor: "pointer",
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#0D9488"
      : state.isFocused
        ? "#F0FDFA"
        : "#FFFFFF",
    color: state.isSelected ? "#FFFFFF" : "#1a1a1a",
    fontSize: "0.875rem",
    cursor: "pointer",
    "&:active": {
      backgroundColor: "#0b7a70",
      color: "#FFFFFF",
    },
  }),
  menu: (base) => ({
    ...base,
    borderRadius: "0.75rem",
    boxShadow: "0 8px 24px rgba(22, 78, 99, 0.15)",
    border: "1px solid #e2e8f0",
    overflow: "hidden",
    zIndex: 30,
  }),
  placeholder: (base) => ({
    ...base,
    color: "#6b7280",
    fontSize: "0.875rem",
  }),
  singleValue: (base) => ({
    ...base,
    color: "#1a1a1a",
    fontWeight: "500",
    fontSize: "0.875rem",
  }),
};

export default function ReportForm({
  mode,
  initialData = {},
  onSubmit,
  loading,
}) {
  const [categories, setCategories] = useState([]);
  const [catLoading, setCatLoading] = useState(true);
  const [creatingCategory, setCreatingCategory] = useState(false);

  const [title, setTitle] = useState(initialData.title || "");
  const [description, setDescription] = useState(initialData.description || "");
  const [categoryId, setCategoryId] = useState(
    (typeof initialData.categoryId === "object"
      ? initialData.categoryId?._id
      : initialData.categoryId) || "",
  );
  const [eventDate, setEventDate] = useState(
    initialData.eventDate ? initialData.eventDate.slice(0, 10) : "",
  );
  const [locationDesc, setLocationDesc] = useState(
    initialData.location?.description || "",
  );
  const [mapsUrl, setMapsUrl] = useState(
    initialData.location?.googleMapsUrl || "",
  );
  const [prize, setPrize] = useState(initialData.onFindPrize || "");
  const [images, setImages] = useState([]);
  const [previewUrls, setPreviewUrls] = useState(
    initialData.images ? initialData.images.map((img) => img.url) : [],
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get("/category");
        const cats = res.data?.data || res.data?.categories || res.data || [];
        setCategories(Array.isArray(cats) ? cats : []);
      } catch {
        setCategories([]);
      } finally {
        setCatLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const handleCreateCategory = async (inputValue) => {
    if (!inputValue || !inputValue.trim()) return;
    setCreatingCategory(true);
    try {
      const res = await api.post("/category", { name: inputValue.trim() });
      const newCategory = res.data?.data || res.data;
      setCategories((prev) => [...prev, newCategory]);
      setCategoryId(newCategory._id);
      toast.fire({
        icon: "success",
        title: `Category "${newCategory.name}" created!`,
      });
    } catch (err) {
      toast.fire({
        icon: "error",
        title:
          err.response?.data?.message || "Failed to create custom category",
      });
    } finally {
      setCreatingCategory(false);
    }
  };

  const categoryOptions = categories.map((cat) => ({
    value: cat._id,
    label: cat.name,
  }));

  const selectedCategoryOption =
    categoryOptions.find((opt) => opt.value === categoryId) ||
    (categoryId && typeof initialData.categoryId === "object"
      ? {
          value: initialData.categoryId._id,
          label: initialData.categoryId.name,
        }
      : null);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviewUrls(urls);
  };

  const validate = () => {
    const errs = {};
    if (!title.trim()) errs.title = "Title is required.";
    if (mode === "lost" && !prize && prize !== 0) {
      errs.prize = "Reward amount is required for lost items.";
    }
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});

    const formData = new FormData();
    formData.append("title", title.trim());
    if (description.trim()) formData.append("description", description.trim());
    if (categoryId) formData.append("categoryId", categoryId);
    if (eventDate) formData.append("eventDate", eventDate);

    // Using bracket notation so Express parses location as nested object
    if (locationDesc.trim())
      formData.append("location[description]", locationDesc.trim());
    if (mapsUrl.trim())
      formData.append("location[googleMapsUrl]", mapsUrl.trim());

    if (mode === "lost" && prize !== "") formData.append("onFindPrize", prize);
    images.forEach((img) => formData.append("images", img));

    onSubmit(formData, mode);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Dynamic Empathy / Honesty Notice Banner */}
      {mode === "lost" ? (
        <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-300 text-amber-950 flex items-start gap-3 shadow-sm">
          <i className="fa-solid fa-face-frown text-3xl text-amber-600 mt-0.5 flex-shrink-0"></i>
          <div>
            <h4 className="font-extrabold text-sm text-amber-950 flex items-center gap-2">
              <span>We're so sorry to hear you lost your item!</span>
              <span className="text-base">😔</span>
            </h4>
            <p className="text-xs text-amber-900 mt-1 leading-relaxed">
              Losing something is distressing. Please fill in distinguishing
              traits, last known location, and details below so the community
              can identify and return it to you.
            </p>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-teal-50 border-2 border-teal-300 text-teal-950 flex items-start gap-3 shadow-sm">
          <i className="fa-solid fa-hand-holding-heart text-3xl text-secondary mt-0.5 flex-shrink-0"></i>
          <div>
            <h4 className="font-extrabold text-sm text-secondary flex items-center gap-2">
              <span>Thank you for your honesty and kindness!</span>
              <span className="text-base">🌟</span>
            </h4>
            <p className="text-xs text-teal-900 mt-1 leading-relaxed">
              It takes integrity to report a found item. Please share the
              details so we can securely reunite it with its rightful owner.
            </p>
          </div>
        </div>
      )}

      {/* Title */}
      <div>
        <label className="block text-sm font-semibold text-brandDark mb-1.5">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          placeholder={
            mode === "lost"
              ? "e.g. Black leather wallet"
              : "e.g. Found blue backpack"
          }
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-brandDark placeholder-brandMuted bg-surface outline-none transition-colors ${
            errors.title
              ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
              : "border-brandBorder focus:border-secondary focus:ring-2 focus:ring-teal-500/15"
          }`}
        />
        {errors.title && (
          <p className="mt-1 text-xs text-red-600 font-medium">
            {errors.title}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-semibold text-brandDark mb-1.5">
          Description
        </label>
        <textarea
          rows={3}
          placeholder="About the item BUT dont describe every detail, further detail can be used for the item verification"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-lg border border-brandBorder text-sm text-brandDark placeholder-brandMuted bg-surface outline-none focus:border-secondary focus:ring-2 focus:ring-teal-500/15 transition-colors resize-y min-h-[80px]"
        />
      </div>

      {/* Category & Date Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-brandDark mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <i className="fa-solid fa-tag text-xs text-secondary"></i>
              <span>Category</span>
            </span>
            <span className="text-[11px] font-normal text-brandMuted">
              (Select or type custom)
            </span>
          </label>
          <CreatableSelect
            isClearable
            isDisabled={catLoading || creatingCategory}
            isLoading={catLoading || creatingCategory}
            options={categoryOptions}
            value={selectedCategoryOption}
            onChange={(selected) =>
              setCategoryId(selected ? selected.value : "")
            }
            onCreateOption={handleCreateCategory}
            placeholder="Select or create category..."
            formatCreateLabel={(inputValue) => `+ Create "${inputValue}"`}
            styles={customSelectStyles}
            noOptionsMessage={() => "Type to add custom category"}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-brandDark mb-1.5 flex items-center gap-1.5">
            <i className="fa-regular fa-calendar text-xs text-secondary"></i>
            <span>Event Date</span>
          </label>
          <input
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-brandBorder text-sm text-brandDark bg-surface outline-none focus:border-secondary focus:ring-2 focus:ring-teal-500/15 transition-colors"
          />
        </div>
      </div>

      {/* Location Details */}
      <div className="pt-2 border-t border-brandBorder space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
          <i className="fa-solid fa-location-dot text-secondary"></i>
          <span>Location Information</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-brandDark mb-1">
              Location Name / Description
            </label>
            <input
              type="text"
              placeholder="e.g. Central Library 2nd floor"
              value={locationDesc}
              onChange={(e) => setLocationDesc(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-brandBorder text-sm text-brandDark placeholder-brandMuted bg-surface outline-none focus:border-secondary focus:ring-2 focus:ring-teal-500/15 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brandDark mb-1">
              Google Maps URL
            </label>
            <input
              type="url"
              placeholder="https://maps.google.com/..."
              value={mapsUrl}
              onChange={(e) => setMapsUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-brandBorder text-sm text-brandDark placeholder-brandMuted bg-surface outline-none focus:border-secondary focus:ring-2 focus:ring-teal-500/15 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Reward / Prize – only for LOST */}
      {mode === "lost" && (
        <div className="pt-2 border-t border-brandBorder">
          <label className="block text-sm font-bold text-accent mb-1 flex items-center gap-1.5">
            <i className="fa-solid fa-trophy text-accent"></i>
            <span>
              Reward / Finder's Prize (₹){" "}
              <span className="text-red-500">*</span>
            </span>
          </label>
          <input
            type="number"
            min={0}
            placeholder="e.g. 500"
            value={prize}
            onChange={(e) => setPrize(e.target.value)}
            className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-brandDark bg-surface outline-none transition-colors ${
              errors.prize
                ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                : "border-brandBorder focus:border-secondary focus:ring-2 focus:ring-teal-500/15"
            }`}
          />
          {errors.prize ? (
            <p className="mt-1 text-xs text-red-600 font-medium">
              {errors.prize}
            </p>
          ) : (
            <p className="mt-1 text-xs text-brandMuted">
              Offer a prize to encourage honest finders to report back.
            </p>
          )}
        </div>
      )}

      {/* Image Upload */}
      <div className="pt-2 border-t border-brandBorder">
        <label className="block text-xs font-bold uppercase tracking-wider text-primary mb-1.5 flex items-center gap-1.5">
          <i className="fa-solid fa-camera text-secondary"></i>
          <span>Upload Item Photos</span>
        </label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageChange}
          className="w-full text-xs text-brandMuted file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-secondary hover:file:bg-teal-100 cursor-pointer"
        />

        {previewUrls.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2.5">
            {previewUrls.map((url, idx) => (
              <img
                key={idx}
                src={url}
                alt={`Preview ${idx + 1}`}
                className="w-16 h-16 object-cover rounded-lg border border-brandBorder shadow-sm"
              />
            ))}
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="pt-4">
        {mode === "lost" ? (
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-lg font-extrabold text-black text-sm bg-[#FBBF24] hover:bg-amber-500 border border-amber-400 shadow-md active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                <span className="text-black">Submitting Lost Report...</span>
              </>
            ) : (
              <>
                <i className="fa-solid fa-magnifying-glass text-black"></i>
                <span className="text-black">Publish Lost Item Report</span>
              </>
            )}
          </button>
        ) : (
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-lg font-extrabold text-white text-sm bg-secondary hover:bg-secondary-hover shadow-brand active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Submitting Found Report...</span>
              </>
            ) : (
              <>
                <i className="fa-solid fa-box-open"></i>
                <span>Publish Found Item Report</span>
              </>
            )}
          </button>
        )}
      </div>
    </form>
  );
}
