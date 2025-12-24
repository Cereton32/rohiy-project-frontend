import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchUsers,
  enableUser,
  disableUser,
  changeUserPassword,
  registerUser,
} from "../../features/auth/authThunk";
import Snackbar from "../../components/Snackbar";

/* ---------------- SMALL BUTTON SPINNER ---------------- */

const ButtonSpinner = () => (
  <span className="inline-block h-4 w-4 border-2 border-white/60 border-t-white rounded-full animate-spin" />
);

/* ---------------- COMPONENT ---------------- */

const UserManagement = () => {
  const dispatch = useDispatch();
  const { users = [], error } = useSelector((s) => s.auth);

  const [snackbar, setSnackbar] = useState({ message: "", type: "info" });

  const [passwordModal, setPasswordModal] = useState(null);
  const [newPassword, setNewPassword] = useState("");

  const [createModal, setCreateModal] = useState(false);
  const [createEmail, setCreateEmail] = useState("");
  const [createPassword, setCreatePassword] = useState("");

  /* ---------- LOCAL LOADING STATES (PROFESSIONAL) ---------- */
  const [loadingUserId, setLoadingUserId] = useState(null); // enable/disable
  const [creatingUser, setCreatingUser] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  /* Fetch users */
  useEffect(() => {
    dispatch(fetchUsers()).unwrap().catch(() => {
      setSnackbar({ message: "Failed to load users", type: "error" });
    });
  }, [dispatch]);

  /* Auto hide snackbar */
  useEffect(() => {
    if (!snackbar.message) return;
    const t = setTimeout(
      () => setSnackbar({ message: "", type: "info" }),
      3000
    );
    return () => clearTimeout(t);
  }, [snackbar]);

  /* ---------- ENABLE / DISABLE USER ---------- */
  const handleToggleUser = async (user) => {
    setLoadingUserId(user.userId);

    try {
      await dispatch(
        user.isActive
          ? disableUser(user.userId)
          : enableUser(user.userId)
      ).unwrap();

      setSnackbar({
        message: user.isActive ? "User disabled" : "User enabled",
        type: "success",
      });
    } catch {
      setSnackbar({ message: "Action failed", type: "error" });
    } finally {
      setLoadingUserId(null);
    }
  };

  /* ---------- CHANGE PASSWORD ---------- */
  const handlePasswordUpdate = async () => {
    if (!newPassword.trim()) {
      setSnackbar({ message: "Password required", type: "error" });
      return;
    }

    setUpdatingPassword(true);

    try {
      await dispatch(
        changeUserPassword({
          userId: passwordModal.userId,
          newPassword,
        })
      ).unwrap();

      setSnackbar({
        message: "Password updated successfully",
        type: "success",
      });

      setPasswordModal(null);
      setNewPassword("");
    } catch {
      setSnackbar({ message: "Failed to update password", type: "error" });
    } finally {
      setUpdatingPassword(false);
    }
  };

  /* ---------- CREATE USER ---------- */
  const handleCreateUser = async () => {
    if (!createEmail || !createPassword) {
      setSnackbar({ message: "Email & password required", type: "error" });
      return;
    }

    setCreatingUser(true);

    try {
      await dispatch(
        registerUser({
          email: createEmail,
          password: createPassword,
        })
      ).unwrap();

      setSnackbar({
        message: "User created successfully",
        type: "success",
      });

      setCreateModal(false);
      setCreateEmail("");
      setCreatePassword("");

      dispatch(fetchUsers());
    } catch {
      setSnackbar({ message: "User creation failed", type: "error" });
    } finally {
      setCreatingUser(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          User Management
        </h1>

        <button
          onClick={() => setCreateModal(true)}
          className="px-4 py-2 rounded-lg bg-black text-white text-sm"
        >
          + Create User
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mb-4 p-4 rounded-lg bg-red-50 text-red-700">
          {error}
        </div>
      )}

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr className="text-left text-gray-600">
              <th className="px-6 py-3">Email</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.length === 0 && (
              <tr>
                <td colSpan="3" className="p-8 text-center text-gray-400">
                  No users found
                </td>
              </tr>
            )}

            {users.map((user) => {
              const rowLoading = loadingUserId === user.userId;

              return (
                <tr
                  key={user.userId}
                  className="border-b hover:bg-gray-50 transition"
                >
                  <td className="px-6 py-4 font-medium">
                    {user.email}
                  </td>

                  <td>
                    {user.isActive ? (
                      <span className="px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs">
                        Active
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs">
                        Disabled
                      </span>
                    )}
                  </td>

                  <td className="px-6 py-4 flex gap-3">
                    <button
                      disabled={rowLoading}
                      onClick={() => handleToggleUser(user)}
                      className={`text-xs px-3 py-1.5 rounded-lg border flex items-center justify-center min-w-[70px]
                        ${
                          user.isActive
                            ? "border-red-200 text-red-600 hover:bg-red-50"
                            : "border-green-200 text-green-600 hover:bg-green-50"
                        }
                        disabled:opacity-60`}
                    >
                      {rowLoading ? (
                        <ButtonSpinner />
                      ) : user.isActive ? (
                        "Disable"
                      ) : (
                        "Enable"
                      )}
                    </button>

                    <button
                      onClick={() => setPasswordModal(user)}
                      className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-100"
                    >
                      Change Password
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* CREATE USER MODAL */}
      {createModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold mb-4">
              Create New User
            </h3>

            <input
              type="email"
              value={createEmail}
              onChange={(e) => setCreateEmail(e.target.value)}
              placeholder="Email"
              className="w-full border rounded-lg px-4 py-2 mb-3"
            />

            <input
              type="password"
              value={createPassword}
              onChange={(e) => setCreatePassword(e.target.value)}
              placeholder="Password"
              className="w-full border rounded-lg px-4 py-2 mb-4"
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setCreateModal(false)}
                className="px-4 py-2 text-sm rounded-lg border"
              >
                Cancel
              </button>

              <button
                onClick={handleCreateUser}
                disabled={creatingUser}
                className="px-4 py-2 text-sm rounded-lg bg-black text-white flex items-center justify-center min-w-[80px] disabled:opacity-60"
              >
                {creatingUser ? <ButtonSpinner /> : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PASSWORD MODAL */}
      {passwordModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold mb-4">
              Change Password
            </h3>

            <p className="text-sm text-gray-500 mb-3">
              {passwordModal.email}
            </p>

            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
              className="w-full border rounded-lg px-4 py-2 mb-4"
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setPasswordModal(null)}
                className="px-4 py-2 text-sm rounded-lg border"
              >
                Cancel
              </button>

              <button
                onClick={handlePasswordUpdate}
                disabled={updatingPassword}
                className="px-4 py-2 text-sm rounded-lg bg-black text-white flex items-center justify-center min-w-[90px] disabled:opacity-60"
              >
                {updatingPassword ? <ButtonSpinner /> : "Update"}
              </button>
            </div>
          </div>
        </div>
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

export default UserManagement;
