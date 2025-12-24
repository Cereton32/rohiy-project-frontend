import { useState } from "react";
import AddSingleLead from "./AddSingleLead";
import AddBulkLeads from "./AddBulkLeads";

const AddLeads = () => {
  const [activeTab, setActiveTab] = useState("single");

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        Add Leads
      </h1>

      {/* 🔘 TAB SWITCH */}
      <div className="flex w-fit bg-gray-100 rounded-xl p-1 mb-8">
        <button
          onClick={() => setActiveTab("single")}
          className={`px-6 py-2 text-sm font-semibold rounded-lg transition-all duration-300
            ${
              activeTab === "single"
                ? "bg-white shadow text-black"
                : "text-gray-500 hover:text-black"
            }`}
        >
          Add Manually
        </button>

        <button
          onClick={() => setActiveTab("bulk")}
          className={`px-6 py-2 text-sm font-semibold rounded-lg transition-all duration-300
            ${
              activeTab === "bulk"
                ? "bg-white shadow text-black"
                : "text-gray-500 hover:text-black"
            }`}
        >
          Bulk Upload
        </button>
      </div>

      {/* 🧭 SLIDE CONTAINER */}
      <div className="relative overflow-hidden">
        <div
          className={`flex transition-transform duration-500 ease-in-out`}
          style={{
            transform:
              activeTab === "single"
                ? "translateX(0%)"
                : "translateX(-100%)",
          }}
        >
          {/* 🧍 SINGLE */}
          <div className="w-full flex-shrink-0">
            <AddSingleLead />
          </div>

          {/* 📦 BULK */}
          <div className="w-full flex-shrink-0">
            <AddBulkLeads />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddLeads;
