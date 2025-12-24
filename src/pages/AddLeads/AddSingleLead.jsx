import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createLead } from "../../features/leads/leadThunk";

const AddSingleLead = () => {
  const dispatch = useDispatch();
  const { loading } = useSelector((s) => s.leads);

  const [leadName, setLeadName] = useState("");

  // ✅ key–value attribute rows
  const [attributes, setAttributes] = useState([
    { key: "", value: "" },
  ]);

  /* ---------------- HANDLERS ---------------- */

  const handleAttributeChange = (index, field, value) => {
    const updated = [...attributes];
    updated[index][field] = value;
    setAttributes(updated);
  };

  const addAttributeRow = () => {
    setAttributes([...attributes, { key: "", value: "" }]);
  };

  const removeAttributeRow = (index) => {
    setAttributes(attributes.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!leadName.trim()) return;

    // 🔁 Convert key-value rows → JSON
    const attributeObject = {};
    attributes.forEach(({ key, value }) => {
      if (key.trim()) {
        attributeObject[key.trim()] = value;
      }
    });

    dispatch(
      createLead({
        leadName,
        attributes: attributeObject,
      })
    );

    // reset
    setLeadName("");
    setAttributes([{ key: "", value: "" }]);
  };

  return (
    <section className="bg-white rounded-2xl shadow-sm border p-6">
      <h2 className="text-xl font-semibold mb-6">
        Add Lead Manually
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* LEAD NAME */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Lead Name *
          </label>
          <input
            value={leadName}
            onChange={(e) => setLeadName(e.target.value)}
            required
            className="mt-1 w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-black/10"
            placeholder="Rohit Sharma"
          />
        </div>

        {/* ATTRIBUTES */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Lead Attributes
          </label>

          <div className="space-y-3">
            {attributes.map((attr, index) => (
              <div
                key={index}
                className="flex items-center gap-3"
              >
                <input
                  type="text"
                  placeholder="Key (e.g. phone)"
                  value={attr.key}
                  onChange={(e) =>
                    handleAttributeChange(
                      index,
                      "key",
                      e.target.value
                    )
                  }
                  className="w-1/3 border rounded-lg px-3 py-2 text-sm"
                />

                <input
                  type="text"
                  placeholder="Value"
                  value={attr.value}
                  onChange={(e) =>
                    handleAttributeChange(
                      index,
                      "value",
                      e.target.value
                    )
                  }
                  className="w-2/3 border rounded-lg px-3 py-2 text-sm"
                />

                {attributes.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      removeAttributeRow(index)
                    }
                    className="text-red-500 hover:text-red-600"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addAttributeRow}
            className="mt-3 text-sm font-medium text-black hover:underline"
          >
            + Add another attribute
          </button>
        </div>

        {/* SUBMIT */}
        <button
          type="submit"
          disabled={loading}
          className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Create Lead"}
        </button>
      </form>
    </section>
  );
};

export default AddSingleLead;
