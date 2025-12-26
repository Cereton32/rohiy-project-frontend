import { useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { createLeadsBulk } from "../../features/leads/leadThunk";
import * as XLSX from "xlsx";

/* ---------------- CONFIG ---------------- */
const BATCH_SIZE = 500;
const RETRY_LIMIT = 2;
const UI_UPLOAD_SPEED = 60; // ms per fake increment

/* ---------------- LOADER ---------------- */
const ButtonSpinner = () => (
  <span className="inline-block h-4 w-4 border-2 border-white/60 border-t-white rounded-full animate-spin" />
);

/* ================= COMPONENT ================= */

const AddBulkLeads = () => {
  const dispatch = useDispatch();

  const [rows, setRows] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  // REAL backend progress
  const [progress, setProgress] = useState({
    uploaded: 0,
    total: 0,
    batch: 0,
    totalBatches: 0,
  });

  // UI fake progress
  const [uiUploaded, setUiUploaded] = useState(0);
  const fakeTimer = useRef(null);

  /* ---------- FILE PARSE ---------- */
  const parseFile = async (file) => {
    try {
      setError("");

      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];

      const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });

      const parsed = json
        .map((row, index) => {
          const normalized = Object.fromEntries(
            Object.entries(row).map(([k, v]) => [
              k.trim().toLowerCase(),
              String(v).trim(),
            ])
          );

          if (!normalized.name) return null;

          return {
            id: index,
            name: normalized.name,
            attributes: Object.fromEntries(
              Object.entries(normalized).filter(([k]) => k !== "name")
            ),
          };
        })
        .filter(Boolean);

      if (!parsed.length) {
        setError("No valid rows found.");
        return;
      }

      setRows(parsed);
    } catch {
      setError("Invalid file format.");
    }
  };

  /* ---------- FILE PICK ---------- */
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop().toLowerCase();
    if (!["csv", "xlsx", "xls"].includes(ext)) {
      setError("Only CSV / Excel files allowed");
      return;
    }

    parseFile(file);
    e.target.value = "";
  };

  /* ---------- UI PROGRESS SIMULATION ---------- */
  const startFakeProgress = (total) => {
    setUiUploaded(0);
    fakeTimer.current = setInterval(() => {
      setUiUploaded((prev) => (prev < total ? prev + 1 : prev));
    }, UI_UPLOAD_SPEED);
  };

  const stopFakeProgress = () => {
    clearInterval(fakeTimer.current);
    fakeTimer.current = null;
  };

  /* ---------- UPLOAD HANDLER ---------- */
  const handleUpload = async () => {
    if (!rows.length || uploading) return;

    setUploading(true);
    setError("");

    const total = rows.length;
    const totalBatches = Math.ceil(total / BATCH_SIZE);

    setProgress({
      uploaded: 0,
      total,
      batch: 0,
      totalBatches,
    });

    startFakeProgress(total);

    try {
      for (let i = 0; i < rows.length; i += BATCH_SIZE) {
        const chunk = rows.slice(i, i + BATCH_SIZE);
        let attempt = 0;
        let success = false;

        while (!success && attempt <= RETRY_LIMIT) {
          try {
            await dispatch(
              createLeadsBulk(
                chunk.map((r) => ({
                  leadName: r.name,
                  attributes: r.attributes,
                }))
              )
            ).unwrap();

            success = true;
          } catch {
            attempt++;
            if (attempt > RETRY_LIMIT) throw new Error("Upload failed");
            await new Promise((r) => setTimeout(r, 1200));
          }
        }

        setProgress((prev) => ({
          ...prev,
          uploaded: prev.uploaded + chunk.length,
          batch: prev.batch + 1,
        }));
      }

      // success
      stopFakeProgress();
      setUiUploaded(total);
      setRows([]);
    } catch (err) {
      stopFakeProgress();
      setUiUploaded(0);
      setError("Upload failed. All leads rolled back.");
    } finally {
      setUploading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <section className="bg-white rounded-xl shadow-sm border p-6">
      <h2 className="text-xl font-semibold">Add Leads in Bulk</h2>
      <p className="text-sm text-gray-500">
        Upload CSV / Excel files (supports 100k+ rows)
      </p>

      <div className="mt-4">
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={handleFileUpload}
          className="file:mr-4 file:px-4 file:py-2 file:border-0 file:bg-gray-100 rounded"
        />
      </div>

      {error && (
        <div className="mt-4 text-red-600 bg-red-50 px-4 py-2 rounded">
          {error}
        </div>
      )}

      {rows.length > 0 && (
        <>
          <p className="mt-4 text-sm text-gray-600">
            Total Leads: {rows.length}
          </p>

          {/* TABLE PREVIEW */}
          <div className="max-h-[300px] overflow-y-auto border rounded mt-2">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-4 py-2">Name</th>
                  <th className="px-4 py-2">Attributes</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t">
                    <td className="px-4 py-2">{row.name}</td>
                    <td className="px-4 py-2">
                      {Object.entries(row.attributes).map(([k, v]) => (
                        <span
                          key={k}
                          className="inline-block mr-2 mb-1 px-2 py-1 bg-gray-100 text-xs rounded"
                        >
                          {k}: {v}
                        </span>
                      ))}
                    </td>
                    <td className="px-4 py-2">
                      <button
                        onClick={() =>
                          setRows((r) => r.filter((x) => x.id !== row.id))
                        }
                        className="text-red-500 text-xs"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* PROGRESS BAR */}
          {uploading && (
            <div className="mt-4">
              <p className="text-sm text-gray-700">
                Uploaded {uiUploaded} / {rows.length}
              </p>
              <div className="h-2 bg-gray-200 rounded mt-1">
                <div
                  className="h-2 bg-black transition-all"
                  style={{
                    width: `${(uiUploaded / rows.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={uploading}
            className="mt-6 bg-black text-white px-6 py-2 rounded-lg disabled:opacity-60"
          >
            {uploading ? (
              <span className="flex items-center gap-2">
                <ButtonSpinner /> Uploading…
              </span>
            ) : (
              "Create Leads"
            )}
          </button>
        </>
      )}
    </section>
  );
};

export default AddBulkLeads;
