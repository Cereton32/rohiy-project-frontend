import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/axios";

/* ======================================================
   📋 Get all leads
====================================================== */
export const fetchLeads = createAsyncThunk(
  "leads/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/api/v1/leads");
      return res.data.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch leads"
      );
    }
  }
);

/* ======================================================
   🔍 Get single lead by ID (NEW)
====================================================== */
export const fetchLeadById = createAsyncThunk(
  "leads/fetchById",
  async (leadId, { rejectWithValue }) => {
    try {
      const res = await api.get(`/api/v1/leads/${leadId}`);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch lead"
      );
    }
  }
);

/* ======================================================
   ➕ Create single lead
====================================================== */
export const createLead = createAsyncThunk(
  "leads/create",
  async ({ leadName, attributes }, { rejectWithValue }) => {
    try {
      const res = await api.post("/api/v1/leads", { leadName, attributes });
      return res.data.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to create lead"
      );
    }
  }
);

/* ======================================================
   ➕➕ Create leads in bulk
====================================================== */
export const createLeadsBulk = createAsyncThunk(
  "leads/createBulk",
  async (leads, { rejectWithValue }) => {
    try {
      const res = await api.post("/api/v1/leads/bulk", { leads });
      return res.data.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Bulk creation failed"
      );
    }
  }
);

/* ======================================================
   ❌ Delete single lead
====================================================== */
export const deleteLead = createAsyncThunk(
  "leads/delete",
  async (leadId, { rejectWithValue }) => {
    try {
      await api.delete(`/api/v1/leads/${leadId}`);
      return leadId;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Delete failed"
      );
    }
  }
);

/* ======================================================
   ❌ Delete ALL leads (NEW)
====================================================== */
export const deleteAllLeads = createAsyncThunk(
  "leads/deleteAll",
  async (_, { rejectWithValue }) => {
    try {
      await api.delete("/api/v1/leads");
      return true;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to delete all leads"
      );
    }
  }
);

/* ======================================================
   ⭐ Mark priority
====================================================== */
export const markPriority = createAsyncThunk(
  "leads/markPriority",
  async (leadId, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/api/v1/leads/${leadId}/priority`);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to mark priority"
      );
    }
  }
);

/* ======================================================
   ⭐ Unmark priority
====================================================== */
export const unmarkPriority = createAsyncThunk(
  "leads/unmarkPriority",
  async (leadId, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/api/v1/leads/${leadId}/unpriority`);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to unmark priority"
      );
    }
  }
);

/* ======================================================
   🔄 Update lead status
====================================================== */
export const updateLeadStatus = createAsyncThunk(
  "leads/updateStatus",
  async ({ leadId, leadStatus }, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/api/v1/leads/${leadId}/status`, {
        leadStatus,
      });
      return res.data.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to update status"
      );
    }
  }
);
