import { useState } from "react";
import { useDispatch } from "react-redux";
import { createLeadsBulk } from "../../features/leads/leadThunk";
import * as XLSX from "xlsx";

/* ---------------- SMALL BUTTON SPINNER ---------------- */

const ButtonSpinner = () => (
  <span className="inline-block h-4 w-4 border-2 border-white/60 border-t-white rounded-full animate-spin" />
);

/* ---------------- CONSTANTS ---------------- */

const MIN_DELAY = 3500; // ⏱️ intentional 3.5s delay

/* ---------------- COMPONENT ---------------- */

const AddBulkLeads = () => {
  const dispatch = useDispatch();

  const [rows, setRows] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  /* ---------- FILE PARSE ---------- */
  const parseFile = async (file) => {
    try {
      setError("");
  
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array" });
  
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
  
      const json = XLSX.utils.sheet_to_json(worksheet, {
        defval: "",
        raw: false,
      });
  
      const seenNames = new Set();
  
      const parsedRows = json
        .map((row, index) => {
          // ✅ normalize keys
          const normalized = Object.fromEntries(
            Object.entries(row).map(([k, v]) => [
              k.trim().toLowerCase(),
              String(v).trim(),
            ])
          );
  
          const name = normalized["name"];
  
          if (!name) return null;
  
          // ❌ remove duplicates
          if (seenNames.has(name.toLowerCase())) return null;
          seenNames.add(name.toLowerCase());
  
          const attributes = Object.fromEntries(
            Object.entries(normalized).filter(
              ([key, value]) => key !== "name" && value !== ""
            )
          );
  
          return {
            id: index,
            name,
            attributes,
          };
        })
        .filter(Boolean);
  
      if (!parsedRows.length) {
        setError("No valid leads found in the file.");
      }
  
      setRows(parsedRows);
    } catch (err) {
      console.error(err);
      setError("Failed to read Excel file. Please check format.");
    }
  };
  
  /* ---------- FILE UPLOAD ---------- */
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop().toLowerCase();

    if (!["csv", "xlsx", "xls"].includes(ext)) {
      setError("Please upload a CSV or Excel file");
      e.target.value = "";
      return;
    }

    parseFile(file);

    // 🔁 allow re-uploading same file
    e.target.value = "";
  };

  /* ---------- REMOVE ROW ---------- */
  const removeRow = (id) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  /* ---------- CREATE LEADS ---------- */
  const handleUpload = async () => {
    if (!rows.length) return;

    const payload = rows.map((r) => ({
      leadName: r.name,
      attributes: r.attributes,
    }));

    setUploading(true);
    setError("");
    const startTime = Date.now();

    try {
      await dispatch(createLeadsBulk(payload)).unwrap();

      const elapsed = Date.now() - startTime;
      const remaining = Math.max(MIN_DELAY - elapsed, 0);

      setTimeout(() => {
        setRows([]);
        setUploading(false);
      }, remaining);
    } catch {
      setUploading(false);
      setError("Failed to create leads. Please try again.");
    }
  };

  return (
    <section className="bg-white rounded-xl shadow-sm border p-6">
      {/* HEADER */}
      <div className="mb-5">
        <h2 className="text-xl font-semibold">Add Leads in Bulk</h2>
        <p className="text-sm text-gray-500 mt-1">
          Upload CSV / Excel to create multiple leads at once
        </p>
      </div>

      {/* FILE INPUT */}
      <div className="mb-4">
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={handleFileUpload}
          className="block text-sm text-gray-600
            file:mr-4 file:py-2 file:px-4
            file:rounded-lg file:border-0
            file:bg-gray-100 file:text-gray-700
            hover:file:bg-gray-200"
        />
      </div>

      {/* ERROR */}
      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">
          {error}
        </div>
      )}

      {/* PREVIEW */}
      {rows.length > 0 && (
        <>
          <p className="text-sm text-gray-600 mb-3">
            Preview ({rows.length} leads)
          </p>

          <div className="overflow-x-auto border rounded-lg mb-5 max-h-[400px]">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b sticky top-0">
                <tr className="text-left">
                  <th className="px-4 py-2">Name</th>
                  <th className="px-4 py-2">Attributes</th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>

              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b">
                    <td className="px-4 py-3 font-medium">
                      {row.name}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(row.attributes).map(
                          ([key, value]) =>
                            value !== "" && (
                              <span
                                key={key}
                                className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700"
                              >
                                <strong>{key}:</strong>{" "}
                                {String(value)}
                              </span>
                            )
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <button
                        onClick={() => removeRow(row.id)}
                        className="text-red-600 text-xs hover:underline"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ACTION BUTTON */}
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="bg-black text-white px-6 py-2 rounded-lg
              flex items-center justify-center min-w-[160px]
              hover:bg-gray-800 disabled:opacity-60"
          >
            {uploading ? (
              <>
                <ButtonSpinner />
                <span className="ml-2 text-sm">Creating leads…</span>
              </>
            ) : (
              "Create Leads"
            )}
          </button>
        </>
      )}

      {/* FOOTER NOTE */}
      <p className="text-xs text-gray-500 mt-4">
        Excel / CSV must contain a <strong>name</strong> column.
        All other columns are saved as lead attributes.
      </p>
    </section>
  );
};

export default AddBulkLeads;
