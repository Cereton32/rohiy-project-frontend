import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/* ================= LOGIN ================= */

export const loginUser = createAsyncThunk(
  "auth/login",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/v1/auth/login`,
        { email, password }
      );

      return {
        accessToken: res.data.data.accessToken,
        refreshToken: res.data.data.refreshToken,
        user: {
          userId: res.data.data.userId,
          email: res.data.data.email,
        },
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Login failed"
      );
    }
  }
);

/* ================= USERS ================= */

/**
 * 👥 Get all users
 */
export const fetchUsers = createAsyncThunk(
  "auth/fetchUsers",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.accessToken;

      const res = await axios.get(
        `${API_BASE_URL}/api/v1/auth/users`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      return res.data.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch users"
      );
    }
  }
);

/**
 * 🔑 Change user password
 */
export const changeUserPassword = createAsyncThunk(
  "auth/changeUserPassword",
  async ({ userId, newPassword }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.accessToken;

      await axios.patch(
        `${API_BASE_URL}/api/v1/auth/users/${userId}/password`,
        { newPassword },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      return userId;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Password update failed"
      );
    }
  }
);

/**
 * 🚫 Disable user
 */
export const disableUser = createAsyncThunk(
  "auth/disableUser",
  async (userId, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.accessToken;

      await axios.patch(
        `${API_BASE_URL}/api/v1/auth/users/${userId}/disable`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      return userId;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Disable failed"
      );
    }
  }
);

/**
 * ✅ Enable user
 */
export const enableUser = createAsyncThunk(
  "auth/enableUser",
  async (userId, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.accessToken;

      await axios.patch(
        `${API_BASE_URL}/api/v1/auth/users/${userId}/enable`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      return userId;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Enable failed"
      );
    }
  }
);




export const registerUser = createAsyncThunk(
    "auth/register",
    async ({ email, password }, { rejectWithValue }) => {
      try {
        const res = await axios.post(
          `${API_BASE_URL}/api/v1/auth/register`,
          { email, password }
        );
  
        return {
          accessToken: res.data.data.accessToken,
          refreshToken: res.data.data.refreshToken,
          user: {
            userId: res.data.data.userId,
            email: res.data.data.email,
          },
        };
      } catch (err) {
        return rejectWithValue(
          err.response?.data?.message || "Registration failed"
        );
      }
    }
  );