import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import Navbar from "../../components/Navbar";
import { fetchLeads } from "../../features/leads/leadThunk";

const Home = () => {
  const dispatch = useDispatch();
  const { leads = [], loading } = useSelector((s) => s.leads || {});

  // Fetch leads once (dashboard needs fresh data)
  useEffect(() => {
    dispatch(fetchLeads());
  }, [dispatch]);

  // 📊 Derived stats (SAFE + FAST)
  const stats = useMemo(() => {
    const total = leads.length;
    const priority = leads.filter((l) => l.isPriority).length;
    const completed = leads.filter(
      (l) => l.leadStatus === "completed"
    ).length;

    return { total, priority, completed };
  }, [leads]);

  return (
    <div className="min-h-screen bg-gray-50">
     

      <main className="max-w-7xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Dashboard
        </h1>

        <p className="text-gray-600 mb-8">
          Welcome to your lead management dashboard.
        </p>

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* TOTAL */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-sm font-medium text-gray-500">
              Total Leads
            </h3>

            <p className="text-3xl font-bold text-gray-900 mt-2">
              {loading ? "…" : stats.total}
            </p>
          </div>

          {/* PRIORITY */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-sm font-medium text-gray-500">
              High Priority Leads
            </h3>

            <p className="text-3xl font-bold text-gray-900 mt-2">
              {loading ? "…" : stats.priority}
            </p>
          </div>

          {/* COMPLETED */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-sm font-medium text-gray-500">
              Completed Leads
            </h3>

            <p className="text-3xl font-bold text-gray-900 mt-2">
              {loading ? "…" : stats.completed}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;
