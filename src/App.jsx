import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login/Login";
import Home from "./pages/Home/Home";


import ProtectedLayout from "./routes/ProtectedLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import ViewAllLeads from "./pages/ViewAllLeads/ViewAllLeads";
import AddLeads from "./pages/AddLeads/AddLeads";
import UserManagement from "./pages/UserManagement/UserManagement";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Protected */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <Home />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/add-lead"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <AddLeads />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/leads"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <ViewAllLeads />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />



<Route
          path="/user-management"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
            <UserManagement></UserManagement>
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />
      </Routes>



    </BrowserRouter>
  );
}

export default App;
