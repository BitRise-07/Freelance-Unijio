import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  Check,
  Edit3,
  Eye,
  EyeOff,
  MapPin,
  Plus,
  Search,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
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

const titleCase = (value = "") =>
  value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function AdminCollegeManager() {
  const [items, setItems] = useState([]);
  const [draft, setDraft] = useState(emptyCollegeDraft);
  const [editingId, setEditingId] = useState("");
  const [editingSlug, setEditingSlug] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = async (pageNumber = page, search = query) => {
    setLoading(true);
    try {
      const response = await api.get("/admin/colleges", {
        params: { page: pageNumber, limit: 20, q: search || undefined },
      });
      setItems(response.data.items || []);
      setPage(response.data.page || pageNumber);
      setPages(response.data.pages || 1);
      setTotal(response.data.total || 0);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(1, "");
  }, []);

  const resetEditor = () => {
    setDraft(emptyCollegeDraft());
    setEditingId("");
    setEditingSlug(false);
    setShowEditor(false);
  };

  const startCreate = () => {
    setDraft(emptyCollegeDraft());
    setEditingId("");
    setEditingSlug(false);
    setError("");
    setMessage("");
    setShowEditor(true);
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
    setShowEditor(true);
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
      if (editingId) {
        await api.patch("/colleges/" + editingId, payload);
      } else {
        await api.post("/colleges", payload);
      }
      const savedMessage = editingId
        ? "Institution listing updated."
        : "Institution listing created.";
      resetEditor();
      await load(1, query);
      setMessage(savedMessage);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (college) => {
    setUpdatingId(college._id);
    setError("");
    setMessage("");
    try {
      await api.patch("/colleges/" + college._id, {
        isPublished: !college.isPublished,
      });
      await load(page, query);
      setMessage(
        college.isPublished ? "Listing moved to drafts." : "Listing published.",
      );
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setUpdatingId("");
    }
  };

  const visibleItems = items.filter((college) => {
    if (statusFilter === "published") return college.isPublished;
    if (statusFilter === "draft") return !college.isPublished;
    return true;
  });
  const publishedOnPage = items.filter((college) => college.isPublished).length;
  const draftsOnPage = items.length - publishedOnPage;

  return (
    <div className="admin-colleges-page">
      <section className="admin-colleges-overview">
        <div className="admin-colleges-overview__intro">
          <div className="admin-colleges-overview__icon">
            <Building2 size={21} aria-hidden="true" />
          </div>
          <div>
            <h2>Institution directory</h2>
            <p>
              Keep public profiles accurate and decide which institutions appear
              on the website.
            </p>
          </div>
          <button
            type="button"
            onClick={startCreate}
            className="admin-primary-button"
          >
            <Plus size={17} aria-hidden="true" />
            Add institution
          </button>
        </div>

        <div className="admin-college-metrics">
          <article>
            <span>Total matching listings</span>
            <b>{total}</b>
            <small>Across the current search</small>
          </article>
          <article>
            <span>Published on this page</span>
            <b>{publishedOnPage}</b>
            <small>Visible to visitors</small>
          </article>
          <article>
            <span>Drafts on this page</span>
            <b>{draftsOnPage}</b>
            <small>Only staff can see these</small>
          </article>
        </div>
      </section>

      {message && (
        <div className="admin-inline-message" role="status">
          <Check size={17} aria-hidden="true" />
          {message}
        </div>
      )}
      {error && (
        <p className="admin-inline-error" role="alert">
          {error}
        </p>
      )}

      {showEditor && (
        <section className="admin-college-editor" id="admin-college-editor">
          <div className="admin-college-editor__heading">
            <div>
              <span>{editingId ? "EDIT PROFILE" : "NEW PROFILE"}</span>
              <h2>{editingId ? "Update institution" : "Add an institution"}</h2>
              <p>
                Add verified details. Unpublished profiles stay out of public
                college results.
              </p>
            </div>
            <button
              type="button"
              onClick={resetEditor}
              className="admin-icon-button"
              aria-label="Close institution form"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={save}>
            <div className="admin-college-form-grid">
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
                <small>
                  Public page: /colleges/{collegeSlug(draft.slug) || "institution-name"}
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
                <span>Additional location details</span>
                <input
                  maxLength={200}
                  value={draft.location}
                  onChange={(e) =>
                    setDraft({ ...draft, location: e.target.value })
                  }
                />
              </label>
              <label className="field admin-college-form-grid__wide">
                <span>Courses</span>
                <textarea
                  rows={2}
                  maxLength={12000}
                  placeholder="Separate courses with commas"
                  value={draft.courses}
                  onChange={(e) =>
                    setDraft({ ...draft, courses: e.target.value })
                  }
                />
              </label>
              <label className="field admin-college-form-grid__wide">
                <span>Description</span>
                <textarea
                  rows={3}
                  maxLength={3000}
                  placeholder="Add a short, verified description"
                  value={draft.description}
                  onChange={(e) =>
                    setDraft({ ...draft, description: e.target.value })
                  }
                />
              </label>
              <label className="field">
                <span>Official website</span>
                <input
                  type="url"
                  maxLength={500}
                  placeholder="https://example.edu"
                  value={draft.website}
                  onChange={(e) =>
                    setDraft({ ...draft, website: e.target.value })
                  }
                />
              </label>
              <label className="admin-publish-toggle">
                <input
                  type="checkbox"
                  checked={draft.isPublished}
                  onChange={(e) =>
                    setDraft({ ...draft, isPublished: e.target.checked })
                  }
                />
                <span>
                  <b>Publish profile</b>
                  <small>Make this listing visible on the public website</small>
                </span>
              </label>
            </div>
            <div className="admin-college-editor__actions">
              <button
                type="button"
                onClick={resetEditor}
                className="admin-secondary-button"
              >
                Cancel
              </button>
              <button
                disabled={saving}
                className="admin-primary-button"
              >
                {saving ? "Saving..." : editingId ? "Save changes" : "Create listing"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="admin-college-directory">
        <div className="admin-college-directory__header">
          <div>
            <h2>Listings</h2>
            <p>
              {loading
                ? "Loading institutions..."
                : `Showing ${visibleItems.length} of ${total} matching institutions`}
            </p>
          </div>
          <form
            className="admin-college-search"
            onSubmit={(event) => {
              event.preventDefault();
              void load(1, query);
            }}
          >
            <Search size={17} aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, city or page URL"
              aria-label="Search institutions"
            />
            <button type="submit">Search</button>
          </form>
        </div>

        <div className="admin-college-filters" role="group" aria-label="Filter listings">
          {[
            ["all", "All"],
            ["published", "Published"],
            ["draft", "Drafts"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={statusFilter === value}
              onClick={() => setStatusFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="admin-college-empty" role="status">
            Loading institution listings...
          </div>
        ) : visibleItems.length > 0 ? (
          <div className="admin-college-list">
            {visibleItems.map((college) => {
              const location =
                [college.city, college.state].filter(Boolean).join(", ") ||
                college.location ||
                "Location not provided";
              return (
                <article className="admin-college-row" key={college._id}>
                  <div className="admin-college-row__identity">
                    <span className="admin-college-row__mark">
                      {(college.name || "U").slice(0, 1).toUpperCase()}
                    </span>
                    <div>
                      <h3>{college.name}</h3>
                      <p>
                        <MapPin size={14} aria-hidden="true" />
                        {location}
                      </p>
                      <small>/colleges/{college.slug}</small>
                    </div>
                  </div>
                  <div className="admin-college-row__details">
                    <span className="admin-college-type">
                      {titleCase(college.institutionType || "Institution")}
                    </span>
                    <span>
                      {(college.courses || []).length}{" "}
                      {(college.courses || []).length === 1 ? "course" : "courses"}
                    </span>
                  </div>
                  <span
                    className={
                      "admin-college-status " +
                      (college.isPublished ? "is-published" : "is-draft")
                    }
                  >
                    {college.isPublished ? "Published" : "Draft"}
                  </span>
                  <div className="admin-college-row__actions">
                    {college.isPublished && (
                      <Link
                        to={"/colleges/" + college.slug}
                        target="_blank"
                        rel="noreferrer"
                        className="admin-table-action"
                      >
                        <Eye size={15} aria-hidden="true" />
                        Preview
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => edit(college)}
                      className="admin-table-action"
                    >
                      <Edit3 size={15} aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={updatingId === college._id}
                      onClick={() => void togglePublished(college)}
                      className="admin-table-action admin-table-action--publish"
                    >
                      {college.isPublished ? (
                        <EyeOff size={15} aria-hidden="true" />
                      ) : (
                        <Eye size={15} aria-hidden="true" />
                      )}
                      {updatingId === college._id
                        ? "Saving..."
                        : college.isPublished
                          ? "Unpublish"
                          : "Publish"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="admin-college-empty">
            <span><Building2 size={24} /></span>
            <h3>
              {query
                ? "No institutions match your search"
                : statusFilter === "published"
                  ? "No published listings on this page"
                  : statusFilter === "draft"
                    ? "No drafts on this page"
                    : "No institution listings yet"}
            </h3>
            <p>
              {query
                ? "Try a different name, city or URL."
                : "Add an institution profile to start building the directory."}
            </p>
            {!query && statusFilter === "all" && (
              <button
                type="button"
                className="admin-secondary-button"
                onClick={startCreate}
              >
                <Plus size={16} /> Add institution
              </button>
            )}
          </div>
        )}

        {pages > 1 && (
          <div className="admin-college-pagination">
            <span>Page {page} of {pages}</span>
            <div>
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => void load(page - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= pages || loading}
                onClick={() => void load(page + 1)}
              >
                Next <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
