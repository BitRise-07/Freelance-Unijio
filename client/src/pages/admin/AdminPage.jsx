import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Menu, Search, ShieldCheck, X } from "lucide-react";
import { api, errorMessage } from "../../lib/api.js";
import AdminCollegeManager from "./AdminCollegeManager.jsx";
function toLocalDateTimeInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}
function AdminPage() {
  const [user, setUser] = useState(null),
    [login, setLogin] = useState(true),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [showPassword, setShowPassword] = useState(false),
    [mobileNavOpen, setMobileNavOpen] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [items, setItems] = useState([]),
    [stats, setStats] = useState({}),
    [staff, setStaff] = useState([]),
    [selected, setSelected] = useState(null),
    [query, setQuery] = useState(""),
    [status, setStatus] = useState(""),
    [serviceType, setServiceType] = useState(""),
    [assignedTo, setAssignedTo] = useState(""),
    [fromDate, setFromDate] = useState(""),
    [toDate, setToDate] = useState(""),
    [page, setPage] = useState(1),
    [pageCount, setPageCount] = useState(1),
    [totalFiltered, setTotalFiltered] = useState(0),
    [settings, setSettings] = useState({
      businessName: "Unijio",
      socialLinks: {},
    }),
    [savingSettings, setSavingSettings] = useState(false),
    [settingsSaved, setSettingsSaved] = useState(false),
    [followUpAt, setFollowUpAt] = useState(""),
    [savingFollowUp, setSavingFollowUp] = useState(false),
    [retryingEmails, setRetryingEmails] = useState(false),
    [retryStatus, setRetryStatus] = useState(""),
    [note, setNote] = useState(""),
    [staffName, setStaffName] = useState(""),
    [staffEmail, setStaffEmail] = useState(""),
    [addingStaff, setAddingStaff] = useState(false);
  const labels = {
    new: "New",
    pending: "Pending",
    contacted: "Contacted",
    resolved: "Resolved",
  };
  const refresh = async (currentUser = user, pageNumber = page) => {
    const params = {
      q: query || undefined,
      status: status || undefined,
      serviceType: serviceType || undefined,
      assignedTo: assignedTo || undefined,
      from: fromDate || undefined,
      to: toDate ? toDate + "T23:59:59.999Z" : undefined,
      page: pageNumber,
      limit: 25,
    };
    const [summary, list, team, site] = await Promise.all([
      api.get("/dashboard/summary"),
      api.get("/enquiries", { params }),
      api.get("/staff", {
        params: {
          includeInactive: currentUser?.role === "admin" ? "true" : undefined,
        },
      }),
      api.get("/settings"),
    ]);
    setStats(summary.data);
    setItems(list.data.items);
    setPage(list.data.page || pageNumber);
    setPageCount(list.data.pages || 1);
    setTotalFiltered(list.data.total || 0);
    setStaff(team.data.items);
    setSettings(site.data || { businessName: "Unijio", socialLinks: {} });
  };
  const saveSettings = async (event) => {
    event.preventDefault();
    setSavingSettings(true);
    setSettingsSaved(false);
    setError("");
    try {
      const socialLinks = Object.fromEntries(
        Object.entries(settings.socialLinks || {}).filter(([, value]) =>
          String(value || "").trim(),
        ),
      );
      const response = await api.patch("/settings", {
        ...settings,
        socialLinks,
      });
      setSettings(response.data);
      setSettingsSaved(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSavingSettings(false);
    }
  };
  useEffect(() => {
    api
      .get("/auth/csrf")
      .then(() => api.get("/auth/me"))
      .then(async (response) => {
        setUser(response.data.user);
        setLogin(false);
        await refresh(response.data.user);
      })
      .catch(() => setLogin(true));
  }, []);
  const signIn = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.get("/auth/csrf");
      const response = await api.post("/auth/login", { email, password });
      setUser(response.data.user);
      setLogin(false);
      await refresh(response.data.user);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const open = async (item) => {
    try {
      const response = await api.get("/enquiries/" + item._id);
      setSelected(response.data);
      setFollowUpAt(toLocalDateTimeInput(response.data.followUpAt));
    } catch (e) {
      setError(errorMessage(e));
    }
  };
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setLogin(true);
      setUser(null);
    }
  };
  const saveFollowUp = async () => {
    if (!selected) return;
    setSavingFollowUp(true);
    setError("");
    try {
      await api.patch("/enquiries/" + selected._id + "/follow-up", {
        followUpAt: followUpAt ? new Date(followUpAt).toISOString() : null,
      });
      await open(selected);
      await refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSavingFollowUp(false);
    }
  };
  const retryEmailNotifications = async () => {
    setRetryingEmails(true);
    setRetryStatus("");
    setError("");
    try {
      await api.post("/admin/notifications/retry");
      setRetryStatus("Failed notifications were queued for another attempt.");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setRetryingEmails(false);
    }
  };
  if (login || !user)
    return (
      <div className="hero-bg grid min-h-screen place-items-center p-5">
        <form onSubmit={signIn} className="card w-full max-w-md p-8">
          <Link to="/" className="text-sm font-bold text-blue-700">
            ← Back to Unijio
          </Link>
          <span className="mt-6 grid size-12 place-items-center rounded-2xl bg-blue-50 text-blue-700">
            <ShieldCheck />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold text-[#082b70]">
            Staff sign in
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Authorized Unijio administrators and counsellors only.
          </p>
          <label className="field mt-5 block">
            <span>Email address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="field mt-4 block">
            <span>Password</span>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          {error && (
            <p
              role="alert"
              className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
            >
              {error}
            </p>
          )}
          <button disabled={busy} className="btn btn-primary mt-5 w-full">
            {busy ? "Signing in..." : "Sign in"}
          </button>
          <p className="mt-4 text-xs text-slate-400">
            No public staff registration is available.
          </p>
        </form>
      </div>
    );
  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-[#082b70] p-5 text-white lg:flex">
        <Link to="/" className="text-xl font-extrabold">
          ◈ unijio
        </Link>
        <small className="mt-1 text-blue-200">Counselling dashboard</small>
        <nav className="mt-10 grid gap-2 text-sm">
          <a href="#overview" className="rounded-xl bg-white/10 px-3 py-3">
            Overview
          </a>
          <a
            href="#enquiries"
            className="rounded-xl px-3 py-3 hover:bg-white/10"
          >
            Enquiries
          </a>
          <a href="#team" className="rounded-xl px-3 py-3 hover:bg-white/10">
            Counsellors
          </a>
          {user.role === "admin" && (
            <>
              <a
                href="#colleges"
                className="rounded-xl px-3 py-3 hover:bg-white/10"
              >
                College listings
              </a>
              <a
                href="#settings"
                className="rounded-xl px-3 py-3 hover:bg-white/10"
              >
                Website settings
              </a>
            </>
          )}
        </nav>
        <div className="mt-auto rounded-xl bg-white/10 p-3 text-xs">
          {user.name}
          <p className="text-blue-200">{user.role}</p>
        </div>
      </aside>
      <main className="lg:pl-60">
        <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 border-b bg-white px-3 py-2 sm:px-8">
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-800 sm:hidden"
            aria-label="Toggle dashboard navigation"
          >
            {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="min-w-0">
            <b className="block truncate text-sm text-[#082b70]">
              Welcome, {user.name}
            </b>
            <p className="text-xs text-slate-400">
              Manage enquiries and follow-ups
            </p>
          </div>
          <nav className="hidden items-center gap-3 text-xs font-semibold text-blue-800 sm:flex lg:hidden">
            <a href="#overview">Overview</a>
            <a href="#enquiries">Enquiries</a>
            <a href="#team">Team</a>
            {user.role === "admin" && <a href="#colleges">Colleges</a>}
            <a href="#settings">Settings</a>
          </nav>
          <div className="flex shrink-0 gap-1.5">
            <button
              onClick={() => refresh().catch((e) => setError(errorMessage(e)))}
              className="btn btn-light !px-2.5 !py-2 text-xs"
            >
              Refresh
            </button>
            <button
              onClick={logout}
              className="btn btn-light !px-2.5 !py-2 text-xs"
            >
              Sign out
            </button>
          </div>
        </header>
        {mobileNavOpen && (
          <nav className="fixed inset-x-0 top-16 z-30 grid gap-1 border-b bg-white p-3 shadow-lg sm:hidden">
            {[
              ["Overview", "#overview"],
              ["Enquiries", "#enquiries"],
              ["Counsellors", "#team"],
              ...(user.role === "admin"
                ? [["College listings", "#colleges"]]
                : []),
              ...(user.role === "admin"
                ? [["Website settings", "#settings"]]
                : []),
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-semibold text-blue-900 hover:bg-blue-50"
              >
                {label}
              </a>
            ))}
          </nav>
        )}
        <div className="mx-auto max-w-7xl p-5 sm:p-8">
          <span className="eyebrow">Overview</span>
          <h1 className="mt-1 text-3xl font-extrabold text-[#082b70]">
            Enquiry dashboard
          </h1>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {[
              ["Total enquiries", stats.total || 0],
              ["New", stats.counts?.new || 0],
              ["Pending", stats.counts?.pending || 0],
              ["Contacted", stats.counts?.contacted || 0],
              ["Resolved", stats.counts?.resolved || 0],
            ].map(([label, value]) => (
              <div key={label} className="card p-5">
                <span className="text-sm text-slate-500">{label}</span>
                <b className="mt-3 block text-3xl text-[#082b70]">{value}</b>
              </div>
            ))}
          </div>
          {stats.byService?.length > 0 && (
            <section className="card mt-5 p-5">
              <h2 className="font-bold text-[#082b70]">Enquiries by service</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {stats.byService.map((item) => (
                  <div key={item._id}>
                    <div className="flex justify-between text-xs">
                      <span>{item._id.replaceAll("_", " ")}</span>
                      <b>{item.count}</b>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-blue-50">
                      <div
                        className="h-2 rounded-full bg-blue-600"
                        style={{
                          width:
                            Math.max(
                              5,
                              (item.count / Math.max(1, stats.total)) * 100,
                            ) + "%",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
          <div className="mt-6 grid gap-5 xl:grid-cols-[1.3fr_.7fr]">
            <section id="enquiries" className="card overflow-hidden">
              <div className="border-b p-5">
                <div>
                  <h2 className="font-bold text-[#082b70]">Recent enquiries</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Search and open an enquiry to manage it.
                  </p>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  <div className="relative">
                    <Search
                      className="absolute left-2.5 top-2.5 text-slate-400"
                      size={15}
                    />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && refresh(user, 1)}
                      placeholder="Search"
                      className="w-full rounded-lg border py-2 pl-8 pr-2 text-xs"
                    />
                  </div>
                  <select
                    value={status}
                    onChange={(e) => {
                      setStatus(e.target.value);
                      setPage(1);
                    }}
                    className="rounded-lg border px-2 text-xs"
                  >
                    <option value="">All statuses</option>
                    {Object.keys(labels).map((key) => (
                      <option value={key} key={key}>
                        {labels[key]}
                      </option>
                    ))}
                  </select>
                  <select
                    value={serviceType}
                    onChange={(e) => {
                      setServiceType(e.target.value);
                      setPage(1);
                    }}
                    className="rounded-lg border px-2 text-xs"
                  >
                    <option value="">All services</option>
                    {[
                      ["college", "College counselling"],
                      ["education_loan", "Education loan"],
                      ["hostel_pg", "Hostel & PG"],
                      ["room_rental", "Room rental"],
                      ["general", "General"],
                    ].map(([value, label]) => (
                      <option value={value} key={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={assignedTo}
                    onChange={(e) => {
                      setAssignedTo(e.target.value);
                      setPage(1);
                    }}
                    disabled={user.role !== "admin"}
                    className="rounded-lg border px-2 text-xs"
                  >
                    <option value="">All counsellors</option>
                    {staff
                      .filter(
                        (person) =>
                          person.role === "counsellor" && person.isActive,
                      )
                      .map((person) => (
                        <option key={person._id} value={person._id}>
                          {person.name}
                        </option>
                      ))}
                  </select>
                  <input
                    type="date"
                    aria-label="From date"
                    value={fromDate}
                    onChange={(e) => {
                      setFromDate(e.target.value);
                      setPage(1);
                    }}
                    className="rounded-lg border px-2 text-xs"
                  />
                  <input
                    type="date"
                    aria-label="To date"
                    value={toDate}
                    onChange={(e) => {
                      setToDate(e.target.value);
                      setPage(1);
                    }}
                    className="rounded-lg border px-2 text-xs"
                  />
                  <button
                    onClick={() =>
                      refresh(user, 1).catch((e) => setError(errorMessage(e)))
                    }
                    className="btn btn-light !py-2 text-xs"
                  >
                    Apply filters
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      {[
                        "Enquiry ID",
                        "Student",
                        "Service",
                        "Date",
                        "Status",
                        "Assigned counsellor",
                        "Actions",
                      ].map((label) => (
                        <th className="px-3 py-3 font-semibold" key={label}>
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr
                        onClick={() => open(item)}
                        className="cursor-pointer border-t border-slate-50 hover:bg-blue-50/60"
                        key={item._id}
                      >
                        <td className="px-3 py-3 font-mono font-semibold text-blue-700">
                          {item.enquiryId}
                        </td>
                        <td className="px-3 py-3 font-semibold">
                          {item.studentName}
                        </td>
                        <td className="px-3 py-3">
                          {item.serviceType.replaceAll("_", " ")}
                        </td>
                        <td className="px-3 py-3">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-3 py-3">
                          <span className="pill">{labels[item.status]}</span>
                        </td>
                        <td className="px-3 py-3">
                          {item.assignedTo?.name || "Unassigned"}
                        </td>
                        <td className="px-3 py-3">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              open(item);
                            }}
                            className="font-bold text-blue-700"
                          >
                            Open
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {items.length === 0 && (
                  <p className="p-8 text-center text-sm text-slate-400">
                    No enquiries match these filters.
                  </p>
                )}
              </div>
              {totalFiltered > 0 && (
                <div className="flex items-center justify-between border-t border-slate-100 p-3 text-xs">
                  <span>
                    {totalFiltered} enquiries · Page {page} of {pageCount}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() =>
                        refresh(user, page - 1).catch((e) =>
                          setError(errorMessage(e)),
                        )
                      }
                      className="btn btn-light !px-3 !py-2 disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={page >= pageCount}
                      onClick={() =>
                        refresh(user, page + 1).catch((e) =>
                          setError(errorMessage(e)),
                        )
                      }
                      className="btn btn-light !px-3 !py-2 disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </section>
            <section id="team" className="card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-[#082b70]">Counsellor team</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Authorized staff accounts
                  </p>
                </div>
                {user.role === "admin" && (
                  <button
                    onClick={() => setAddingStaff(!addingStaff)}
                    className="grid size-9 place-items-center rounded-lg bg-blue-50 text-lg text-blue-700"
                    aria-label="Add counsellor"
                  >
                    +
                  </button>
                )}
              </div>
              {addingStaff && user.role === "admin" && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      const response = await api.post("/staff", {
                        name: staffName,
                        email: staffEmail,
                        role: "counsellor",
                      });
                      window.alert(
                        "Share this temporary password securely: " +
                          response.data.temporaryPassword,
                      );
                      setAddingStaff(false);
                      setStaffName("");
                      setStaffEmail("");
                      await refresh();
                    } catch (error) {
                      setError(errorMessage(error));
                    }
                  }}
                  className="mt-4 grid gap-2 rounded-xl bg-slate-50 p-3"
                >
                  <input
                    required
                    placeholder="Counsellor name"
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    className="rounded-lg border p-2 text-xs"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email"
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    className="rounded-lg border p-2 text-xs"
                  />
                  <button className="btn btn-primary !py-2 text-xs">
                    Create counsellor
                  </button>
                </form>
              )}
              <div className="mt-4 grid gap-2">
                {staff.map((person) => (
                  <div
                    key={person._id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3"
                  >
                    <span className="text-sm font-semibold">
                      {person.name}
                      <small className="block text-xs font-normal text-slate-400">
                        {person.role} · {person.assignedCount || 0} assigned
                      </small>
                    </span>
                    {user.role === "admin" && person.role === "counsellor" ? (
                      <button
                        onClick={async () => {
                          await api.patch("/staff/" + person._id + "/active", {
                            isActive: !person.isActive,
                          });
                          await refresh();
                        }}
                        className="text-xs font-semibold text-blue-700"
                      >
                        {person.isActive ? "Deactivate" : "Reactivate"}
                      </button>
                    ) : (
                      <span
                        className={
                          "size-2 rounded-full " +
                          (person.isActive ? "bg-emerald-500" : "bg-slate-300")
                        }
                      />
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
          {user.role === "admin" && (
            <>
              <AdminCollegeManager />
              <section id="settings" className="card mt-6 p-5">
                <div>
                  <h2 className="font-bold text-[#082b70]">Website settings</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Manage the verified business details shown on public pages.
                  </p>
                </div>
                <form
                  onSubmit={saveSettings}
                  className="mt-4 grid gap-3 sm:grid-cols-2"
                >
                  <label className="field">
                    <span>Business name</span>
                    <input
                      value={settings.businessName || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          businessName: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>Business email</span>
                    <input
                      type="email"
                      value={settings.businessEmail || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          businessEmail: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>Business phone</span>
                    <input
                      value={settings.businessPhone || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          businessPhone: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>WhatsApp number</span>
                    <input
                      value={settings.whatsappNumber || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          whatsappNumber: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="field sm:col-span-2">
                    <span>Business address</span>
                    <textarea
                      value={settings.address || ""}
                      onChange={(e) =>
                        setSettings({ ...settings, address: e.target.value })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>Instagram URL</span>
                    <input
                      type="url"
                      value={settings.socialLinks?.instagram || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socialLinks: {
                            ...settings.socialLinks,
                            instagram: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>Facebook URL</span>
                    <input
                      type="url"
                      value={settings.socialLinks?.facebook || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socialLinks: {
                            ...settings.socialLinks,
                            facebook: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>LinkedIn URL</span>
                    <input
                      type="url"
                      value={settings.socialLinks?.linkedin || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socialLinks: {
                            ...settings.socialLinks,
                            linkedin: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <div className="flex items-end justify-between gap-3">
                    <span>
                      {settingsSaved && (
                        <small className="text-emerald-700">
                          Settings saved.
                        </small>
                      )}
                    </span>
                    <button
                      disabled={savingSettings}
                      className="btn btn-primary disabled:opacity-60"
                    >
                      {savingSettings ? "Saving..." : "Save settings"}
                    </button>
                  </div>
                </form>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div>
                    <b className="text-sm text-[#082b70]">Email delivery</b>
                    <p className="mt-1 text-xs text-slate-500">
                      Failed messages stop after five attempts; retry them here.
                    </p>
                    {retryStatus && (
                      <p className="mt-1 text-xs text-emerald-700">
                        {retryStatus}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={retryingEmails}
                    onClick={retryEmailNotifications}
                    className="btn btn-light !px-3 !py-2 text-xs disabled:opacity-60"
                  >
                    {retryingEmails
                      ? "Queueing..."
                      : "Retry failed notifications"}
                  </button>
                </div>
              </section>
            </>
          )}
          {error && (
            <p
              role="alert"
              className="mt-5 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
            >
              {error}
            </p>
          )}
        </div>
      </main>
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/40"
          onClick={() => setSelected(null)}
        >
          <section
            onClick={(event) => event.stopPropagation()}
            className="h-full w-full max-w-xl overflow-y-auto bg-white p-5 shadow-2xl sm:p-7"
          >
            <button
              onClick={() => setSelected(null)}
              className="text-sm font-semibold text-blue-700"
            >
              Close details
            </button>
            <p className="mt-6 font-mono text-xs text-blue-700">
              {selected.enquiryId}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#082b70]">
              {selected.studentName}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {selected.email} · {selected.contactNumber}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              WhatsApp: {selected.whatsappNumber}
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="field">
                <span>Status</span>
                <select
                  value={selected.status}
                  onChange={async (e) => {
                    await api.patch("/enquiries/" + selected._id + "/status", {
                      status: e.target.value,
                    });
                    await open(selected);
                    await refresh();
                  }}
                >
                  {Object.keys(labels).map((key) => (
                    <option value={key} key={key}>
                      {labels[key]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Assigned counsellor</span>
                <select
                  disabled={user.role !== "admin"}
                  value={selected.assignedTo?._id || ""}
                  onChange={async (e) => {
                    await api.patch("/enquiries/" + selected._id + "/assign", {
                      counsellorId: e.target.value,
                    });
                    await open(selected);
                    await refresh();
                  }}
                >
                  <option value="">Unassigned</option>
                  {staff
                    .filter((person) => person.role === "counsellor")
                    .map((person) => (
                      <option key={person._id} value={person._id}>
                        {person.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
              <h3 className="font-bold">Follow-up reminder</h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                The assigned counsellor will receive an email when this reminder
                is due.
              </p>
              {selected.followUpReminderSentAt && (
                <p className="mt-2 text-xs text-emerald-700">
                  Last reminder sent{" "}
                  {new Date(selected.followUpReminderSentAt).toLocaleString()}.
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  type="datetime-local"
                  aria-label="Follow-up date and time"
                  value={followUpAt}
                  onChange={(e) => setFollowUpAt(e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border bg-white px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  disabled={savingFollowUp}
                  onClick={saveFollowUp}
                  className="btn btn-primary !px-3 !py-2 text-xs disabled:opacity-60"
                >
                  {savingFollowUp ? "Saving..." : "Save reminder"}
                </button>
                <button
                  type="button"
                  onClick={() => setFollowUpAt("")}
                  className="btn btn-light !px-3 !py-2 text-xs"
                >
                  Clear date
                </button>
              </div>
            </div>
            <h3 className="mt-6 font-bold">Requirements</h3>
            <div className="mt-2 rounded-xl bg-slate-50 p-4 text-sm">
              {Object.entries(selected.details || {}).map(([key, value]) => (
                <p className="mb-2" key={key}>
                  <span className="capitalize text-slate-500">
                    {key.replace(/([A-Z])/g, " $1")}:{" "}
                  </span>
                  <b>{String(value)}</b>
                </p>
              ))}
            </div>
            <h3 className="mt-6 font-bold">Internal notes</h3>
            {(selected.notes || []).map((item, index) => (
              <div
                key={index}
                className="mt-2 rounded-xl bg-amber-50 p-3 text-sm"
              >
                {item.text}
                <small className="mt-1 block text-slate-400">
                  {new Date(item.createdAt).toLocaleString()}
                </small>
              </div>
            ))}
            <div className="mt-3 flex gap-2">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a staff-only note"
                className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-sm"
              />
              <button
                onClick={async () => {
                  if (!note.trim()) return;
                  await api.post("/enquiries/" + selected._id + "/notes", {
                    text: note,
                  });
                  setNote("");
                  await open(selected);
                }}
                className="btn btn-primary !px-3 !py-2 text-xs"
              >
                Add note
              </button>
            </div>
            <h3 className="mt-6 font-bold">Activity history</h3>
            {(selected.activityHistory || [])
              .slice()
              .reverse()
              .map((item, index) => (
                <p
                  className="mt-2 border-l-2 border-blue-200 pl-3 text-xs text-slate-500"
                  key={index}
                >
                  {item.action} · {new Date(item.createdAt).toLocaleString()}
                </p>
              ))}
          </section>
        </div>
      )}
    </div>
  );
}
export default AdminPage;
