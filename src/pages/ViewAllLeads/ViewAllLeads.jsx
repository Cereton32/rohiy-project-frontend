import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchLeads,
  deleteAllLeads,
} from "../../features/leads/leadThunk";
import LeadDetailsDrawer from "./LeadDetailsDrawer";
import Snackbar from "../../components/Snackbar";

/* ---------- UTILS ---------- */
const normalizeValue = (value) => {
  if (value === null || value === undefined) return "";
  if (["string", "number", "boolean"].includes(typeof value)) {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map(normalizeValue).join(" ");
  }
  if (typeof value === "object") {
    return Object.values(value).map(normalizeValue).join(" ");
  }
  return "";
};

/* ---------- COMPONENT ---------- */
const ViewAllLeads = () => {
  const dispatch = useDispatch();
  const { leads = [], loading, error } = useSelector((s) => s.leads || {});

  const [selectedLead, setSelectedLead] = useState(null);
  const [search, setSearch] = useState("");

  // Filters
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [repeatedFilter, setRepeatedFilter] = useState("all"); 
  // all | repeated | unique

  // Snackbar
  const [snackbar, setSnackbar] = useState({
    message: "",
    type: "info",
  });

  /* Fetch leads */
  useEffect(() => {
    dispatch(fetchLeads()).unwrap().catch(() =>
      setSnackbar({
        message: "Failed to load leads",
        type: "error",
      })
    );
  }, [dispatch]);

  /* Auto-hide snackbar */
  useEffect(() => {
    if (!snackbar.message) return;
    const t = setTimeout(
      () => setSnackbar({ message: "", type: "info" }),
      3000
    );
    return () => clearTimeout(t);
  }, [snackbar]);

  /* ❌ Delete all leads */
  const handleDeleteAll = async () => {
    if (!window.confirm("Are you sure you want to delete ALL leads?")) return;

    try {
      await dispatch(deleteAllLeads()).unwrap();
      setSnackbar({
        message: "All leads deleted successfully",
        type: "success",
      });
    } catch {
      setSnackbar({
        message: "Failed to delete all leads",
        type: "error",
      });
    }
  };

  /* ---------- SEARCH + FILTER LOGIC ---------- */
  const filteredLeads = useMemo(() => {
    let data = Array.isArray(leads) ? leads : [];

    // ⭐ Priority filter
    if (priorityFilter === "priority") {
      data = data.filter((l) => l.isPriority === true);
    }
    if (priorityFilter === "regular") {
      data = data.filter((l) => l.isPriority === false);
    }

    // 📌 Status filter
    if (statusFilter !== "all") {
      data = data.filter(
        (l) => (l.leadStatus || "initiated") === statusFilter
      );
    }

    // 🔁 Repeated filter
    if (repeatedFilter === "repeated") {
      data = data.filter((l) => l.isRepeated === true);
    }
    if (repeatedFilter === "unique") {
      data = data.filter((l) => l.isRepeated !== true);
    }

    // 🔍 Search
    if (!search.trim()) return data;

    const q = search.toLowerCase();
    return data.filter((lead) => {
      const name = normalizeValue(lead.leadName).toLowerCase();
      const attrs = normalizeValue(lead.attributes).toLowerCase();
      return `${name} ${attrs}`.includes(q);
    });
  }, [leads, search, priorityFilter, statusFilter, repeatedFilter]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* HEADER */}
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Leads</h1>

          <button
            onClick={handleDeleteAll}
            className="px-4 py-2 text-sm font-medium rounded-lg
                       bg-red-600 text-white hover:bg-red-700"
          >
            Delete All
          </button>
        </div>

        {/* SEARCH */}
        <div className="relative w-full md:w-96">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email, any attribute…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border
                       border-gray-200 focus:ring-2 focus:ring-black/10"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            🔍
          </span>
        </div>

        {/* FILTERS */}
        <div className="flex flex-wrap gap-3">
          {/* PRIORITY */}
          {[
            { key: "all", label: "All Leads" },
            { key: "priority", label: "High Priority" },
            { key: "regular", label: "Standard" },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setPriorityFilter(f.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium
                ${
                  priorityFilter === f.key
                    ? "bg-black text-white"
                    : "bg-gray-100 text-gray-700"
                }`}
            >
              {f.label}
            </button>
          ))}

          {/* STATUS */}
          {[
            { key: "all", label: "All Status" },
            { key: "initiated", label: "Initiated" },
            { key: "in_touch", label: "In Touch" },
            { key: "completed", label: "Completed" },
            { key: "dead", label: "Dead" },
          ].map((s) => (
            <button
              key={s.key}
              onClick={() => setStatusFilter(s.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium
                ${
                  statusFilter === s.key
                    ? "bg-black text-white"
                    : "bg-gray-100 text-gray-700"
                }`}
            >
              {s.label}
            </button>
          ))}

          {/* REPEATED */}
          {[
            { key: "all", label: "All" },
            { key: "repeated", label: "Repeated" },
            { key: "unique", label: "Unique" },
          ].map((r) => (
            <button
              key={r.key}
              onClick={() => setRepeatedFilter(r.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium
                ${
                  repeatedFilter === r.key
                    ? "bg-black text-white"
                    : "bg-gray-100 text-gray-700"
                }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr className="text-left text-gray-600">
              <th className="px-6 py-3">Name</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Repeated</th>
              <th>Created</th>
            </tr>
          </thead>

          <tbody>
            {!loading && filteredLeads.map((lead) => (
              <tr
                key={lead.leadId}
                onClick={() => setSelectedLead(lead)}
                className="border-b hover:bg-gray-50 cursor-pointer"
              >
                <td className="px-6 py-4 font-medium">
                  {lead.leadName || "—"}
                </td>

                <td className="capitalize">
                  <span className="px-2 py-1 rounded-full bg-gray-100 text-xs">
                    {(lead.leadStatus || "initiated").replace("_", " ")}
                  </span>
                </td>

                <td>{lead.isPriority ? "High" : "—"}</td>

                <td>
                  {lead.isRepeated ? (
                    <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">
                      Repeated
                    </span>
                  ) : (
                    "—"
                  )}
                </td>

                <td className="text-gray-500">
                  {lead.createdAt
                    ? new Date(lead.createdAt).toLocaleDateString()
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* DRAWER */}
      {selectedLead && (
        <LeadDetailsDrawer
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
        />
      )}

      {/* SNACKBAR */}
      <Snackbar
        message={snackbar.message}
        type={snackbar.type}
        onClose={() => setSnackbar({ message: "", type: "info" })}
      />
    </div>
  );
};

export default ViewAllLeads;
