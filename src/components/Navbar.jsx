import { NavLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";

const Navbar = () => {
  const dispatch = useDispatch();

  // 👇 get user from redux
  const user = useSelector((state) => state.auth.user);

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive
        ? "text-black border-b-2 border-black pb-1"
        : "text-gray-600 hover:text-black"
    }`;

  // 👇 derive display name (professional touch)
  const displayName = user?.email
    ? user.email.split("@")[0]
    : "User";

  return (
    <header className="w-full bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand + User */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-black text-white flex items-center justify-center font-bold uppercase">
              {displayName.charAt(0)}
            </div>

            <div className="leading-tight">
              <p className="text-sm font-semibold text-gray-900">
                {displayName}
              </p>
              <p className="text-xs text-gray-500">
                {user?.email}
              </p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center space-x-8">
            <NavLink to="/" end className={linkClass}>
              Dashboard
            </NavLink>

            <NavLink to="/add-lead" className={linkClass}>
              Add Lead
            </NavLink>

            <NavLink to="/leads" className={linkClass}>
              View Leads
            </NavLink>


            <NavLink to="/user-management" className={linkClass}>
             User Management
            </NavLink>
          </nav>

          {/* Logout */}
          <button
            onClick={() => dispatch(logout())}
            className="text-sm font-semibold text-red-600 hover:text-red-700 transition"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
