import { useEffect, useState } from "react";
import { api, errorMessage } from "../../lib/api.js";
const emptyCollegeDraft = () => ({
  name: "",
  slug: "",
  city: "",
  state: "",
  location: "",
  description: "",
  courses: "",
  institutionType: "other",
  website: "",
  isPublished: false,
});
const collegeSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
function AdminColleges() {
  const [items, setItems] = useState([]),
    [draft, setDraft] = useState(emptyCollegeDraft),
    [editingId, setEditingId] = useState(""),
    [editingSlug, setEditingSlug] = useState(false),
    [query, setQuery] = useState(""),
    [page, setPage] = useState(1),
    [pages, setPages] = useState(1),
    [total, setTotal] = useState(0),
    [loading, setLoading] = useState(true),
    [saving, setSaving] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  const load = async (pageNumber = page, search = query) => {
    setLoading(true);
    try {
      const response = await api.get("/admin/colleges", {
        params: { page: pageNumber, limit: 20, q: search || undefined },
      });
      setItems(response.data.items);
      setPage(response.data.page);
      setPages(response.data.pages);
      setTotal(response.data.total);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void load(1, "");
  }, []);
  const reset = () => {
    setDraft(emptyCollegeDraft());
    setEditingId("");
    setEditingSlug(false);
  };
  const edit = (college) => {
    setDraft({
      name: college.name || "",
      slug: college.slug || "",
      city: college.city || "",
      state: college.state || "",
      location: college.location || "",
      description: college.description || "",
      courses: (college.courses || []).join(", "),
      institutionType: college.institutionType || "other",
      website: college.website || "",
      isPublished: Boolean(college.isPublished),
    });
    setEditingId(college._id);
    setEditingSlug(true);
    setMessage("");
    setError("");
  };
  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    const payload = {
      ...draft,
      slug: collegeSlug(draft.slug),
      courses: String(draft.courses || "")
        .split(/[\n,]/)
        .map((course) => course.trim())
        .filter(Boolean),
    };
    try {
      if (editingId) await api.patch("/colleges/" + editingId, payload);
      else await api.post("/colleges", payload);
      const savedMessage = editingId
        ? "Institution listing updated."
        : "Institution listing created.";
      reset();
      await load(1, query);
      setMessage(savedMessage);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };
  const togglePublished = async (college) => {
    setError("");
    setMessage("");
    try {
      await api.patch("/colleges/" + college._id, {
        isPublished: !college.isPublished,
      });
      await load();
      setMessage(
        college.isPublished ? "Listing unpublished." : "Listing published.",
      );
    } catch (e) {
      setError(errorMessage(e));
    }
  };
  return (
    <section id="colleges" className="card mt-6 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-[#082b70]">College listings</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Add verified institution information. Only published listings appear
            on the public site.
          </p>
        </div>
        <span className="pill">{total} total</span>
      </div>
      <form onSubmit={save} className="mt-5 rounded-2xl bg-slate-50 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-[#082b70]">
            {editingId ? "Edit institution" : "Add an institution"}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="text-xs font-semibold text-blue-700"
            >
              Cancel edit
            </button>
          )}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="field">
            <span>Institution name *</span>
            <input
              required
              minLength={2}
              maxLength={160}
              value={draft.name}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  name: e.target.value,
                  ...(!editingSlug
                    ? { slug: collegeSlug(e.target.value) }
                    : {}),
                })
              }
            />
          </label>
          <label className="field">
            <span>Page URL *</span>
            <input
              required
              minLength={2}
              maxLength={180}
              pattern="[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*"
              value={draft.slug}
              onChange={(e) => {
                setEditingSlug(true);
                setDraft({ ...draft, slug: e.target.value });
              }}
            />
            <small className="text-xs text-slate-400">
              /colleges/{collegeSlug(draft.slug) || "institution-name"}
            </small>
          </label>
          <label className="field">
            <span>Institution type</span>
            <select
              value={draft.institutionType}
              onChange={(e) =>
                setDraft({ ...draft, institutionType: e.target.value })
              }
            >
              <option value="government">Government</option>
              <option value="private">Private</option>
              <option value="other">Other / not specified</option>
            </select>
          </label>
          <label className="field">
            <span>City</span>
            <input
              maxLength={100}
              value={draft.city}
              onChange={(e) => setDraft({ ...draft, city: e.target.value })}
            />
          </label>
          <label className="field">
            <span>State</span>
            <input
              maxLength={100}
              value={draft.state}
              onChange={(e) => setDraft({ ...draft, state: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Location details</span>
            <input
              maxLength={200}
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
            />
          </label>
          <label className="field sm:col-span-2 lg:col-span-3">
            <span>Courses (comma separated)</span>
            <input
              maxLength={12000}
              placeholder="e.g. Computer Science, Commerce, Nursing"
              value={draft.courses}
              onChange={(e) => setDraft({ ...draft, courses: e.target.value })}
            />
          </label>
          <label className="field sm:col-span-2 lg:col-span-3">
            <span>Description</span>
            <textarea
              maxLength={3000}
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
            />
          </label>
          <label className="field sm:col-span-2">
            <span>Official website</span>
            <input
              type="url"
              maxLength={500}
              placeholder="https://example.edu"
              value={draft.website}
              onChange={(e) => setDraft({ ...draft, website: e.target.value })}
            />
          </label>
          <label className="flex min-h-11 items-center gap-2 self-end rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
            <input
              type="checkbox"
              checked={draft.isPublished}
              onChange={(e) =>
                setDraft({ ...draft, isPublished: e.target.checked })
              }
            />
            Publish on public website
          </label>
        </div>
        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
          >
            {error}
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            disabled={saving}
            className="btn btn-primary disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Save changes"
                : "Create listing"}
          </button>
          {message && (
            <span role="status" className="text-sm text-emerald-700">
              {message}
            </span>
          )}
        </div>
      </form>
      <div className="mt-6 flex flex-wrap gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) =>
            e.key === "Enter" && (e.preventDefault(), void load(1, query))
          }
          placeholder="Search name, city or URL"
          className="min-w-0 flex-1 rounded-xl border px-3 py-2.5 text-sm"
        />
        <button
          type="button"
          onClick={() => void load(1, query)}
          className="btn btn-light !py-2.5 text-sm"
        >
          Search
        </button>
      </div>
      {loading ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Loading institution listings...
        </p>
      ) : items.length ? (
        <div className="mt-3 divide-y divide-slate-100">
          {items.map((college) => (
            <article
              key={college._id}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >
              <div className="min-w-0">
                <h3 className="font-semibold text-[#082b70]">{college.name}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {[college.city, college.state].filter(Boolean).join(", ") ||
                    "Location not provided"}{" "}
                  · /colleges/{college.slug}
                </p>
                <span
                  className={
                    "mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold " +
                    (college.isPublished
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600")
                  }
                >
                  {college.isPublished ? "Published" : "Unpublished"}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => edit(college)}
                  className="btn btn-light !px-3 !py-2 text-xs"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void togglePublished(college)}
                  className="btn btn-light !px-3 !py-2 text-xs"
                >
                  {college.isPublished ? "Unpublish" : "Publish"}
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-slate-500">
          {query
            ? "No listings match this search."
            : "No institution listings yet. Add verified information above."}
        </p>
      )}
      {pages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
          <span>
            Page {page} of {pages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => void load(page - 1)}
              className="btn btn-light !px-3 !py-2 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pages || loading}
              onClick={() => void load(page + 1)}
              className="btn btn-light !px-3 !py-2 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
export default AdminColleges;
