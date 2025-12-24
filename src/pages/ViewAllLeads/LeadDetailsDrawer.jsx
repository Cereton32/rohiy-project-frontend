import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import {
  deleteLead,
  markPriority,
  updateLeadStatus,
} from "../../features/leads/leadThunk";

const LeadDetailsDrawer = ({ lead, onClose }) => {
  const dispatch = useDispatch();

  // 🔹 Loading states
  const [actionLoading, setActionLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("");

  // 🔹 Snackbar
  const [snackbar, setSnackbar] = useState("");

  // 🔹 Artificial delay (MANDATORY)
  const delay = (ms = 4500) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  // 🔹 Auto-hide snackbar
  useEffect(() => {
    if (!snackbar) return;
    const t = setTimeout(() => setSnackbar(""), 2500);
    return () => clearTimeout(t);
  }, [snackbar]);

  // 🔹 Status change handler
  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;

    setLoadingText("Updating lead status...");
    setActionLoading(true);

    await delay();

    await dispatch(
      updateLeadStatus({
        leadId: lead.leadId,
        leadStatus: newStatus,
      })
    );

    setActionLoading(false);

    // ✅ COMPLETED FLOW
    if (newStatus === "completed") {
      setSnackbar("Lead marked as completed");

      setTimeout(() => {
        onClose(); // go back / close drawer
      }, 1500);
    }
  };

  // 🔹 Mark priority (ONLY ONCE)
  const handleMarkPriority = async () => {
    if (lead.isPriority) return;

    setLoadingText("Marking as high priority...");
    setActionLoading(true);

    await delay();

    await dispatch(markPriority(lead.leadId));

    setActionLoading(false);
    setSnackbar("Lead marked as high priority");
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-end z-50">
      <div className="w-full max-w-md bg-white h-full flex flex-col relative animate-slide-in">

        {/* 🔹 ACTION LOADER */}
        {actionLoading && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-black/20 border-t-black rounded-full animate-spin mb-4" />
            <p className="text-sm font-medium text-gray-700">
              {loadingText}
            </p>
          </div>
        )}

        {/* HEADER */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Lead Details
          </h2>
          <button
            onClick={onClose}
            disabled={actionLoading}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        {/* CONTENT */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* NAME */}
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              {lead.leadName || "Unnamed Lead"}
            </h3>

            {lead.isPriority && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                ⭐ High Priority
              </span>
            )}
          </div>

          {/* STATUS */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Lead Status
            </label>
            <select
              value={lead.leadStatus}
              onChange={handleStatusChange}
              disabled={actionLoading}
              className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm
                disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="initiated">Initiated</option>
              <option value="in_touch">In Touch</option>
              <option value="completed">Completed</option>
              <option value="dead">Dead</option>
            </select>
          </div>

          {/* ATTRIBUTES */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">
              Attributes
            </h4>

            {Object.keys(lead.attributes || {}).length === 0 && (
              <p className="text-sm text-gray-500">
                No attributes available
              </p>
            )}

            <div className="space-y-3">
              {Object.entries(lead.attributes || {}).map(
                ([key, value]) => (
                  <div
                    key={key}
                    className="rounded-xl border bg-gray-50 px-4 py-3"
                  >
                    <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">
                      {key}
                    </p>
                    <p className="text-sm font-medium text-gray-900 break-words">
                      {String(value)}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="border-t px-6 py-4 space-y-3">
          {/* PRIORITY (DISABLED IF ALREADY HIGH) */}
          <button
            onClick={handleMarkPriority}
            disabled={lead.isPriority || actionLoading}
            className={`w-full rounded-xl py-2.5 text-sm font-semibold transition
              ${
                lead.isPriority
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                  : "bg-black text-white hover:bg-gray-900"
              }`}
          >
            {lead.isPriority
              ? "Already High Priority"
              : "Mark as High Priority"}
          </button>

          {/* DELETE */}
          <button
            onClick={() => {
              dispatch(deleteLead(lead.leadId));
              onClose();
            }}
            disabled={actionLoading}
            className="w-full rounded-xl border border-red-200 text-red-600 py-2.5 text-sm hover:bg-red-50 disabled:opacity-50"
          >
            Delete Lead
          </button>
        </div>

        {/* 🔹 SNACKBAR */}
        {snackbar && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-black text-white px-5 py-3 rounded-xl text-sm shadow-lg z-[60]">
            {snackbar}
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadDetailsDrawer;
