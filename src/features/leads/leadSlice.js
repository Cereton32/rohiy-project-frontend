import { createSlice } from "@reduxjs/toolkit";
import {
  fetchLeads,
  createLead,
  createLeadsBulk,
  deleteLead,
  markPriority,
  unmarkPriority,
  updateLeadStatus,
} from "./leadThunk";

const initialState = {
  leads: [],
  loading: false,
  error: null,
};

const leadSlice = createSlice({
  name: "leads",
  initialState,
  reducers: {
    clearLeadError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      // 📋 FETCH
      .addCase(fetchLeads.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchLeads.fulfilled, (state, action) => {
        state.loading = false;
        state.leads = action.payload;
      })
      .addCase(fetchLeads.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ➕ CREATE
      .addCase(createLead.fulfilled, (state, action) => {
        state.leads.unshift(action.payload);
      })

      // ➕➕ BULK CREATE
      .addCase(createLeadsBulk.fulfilled, (state, action) => {
        state.leads = [...action.payload, ...state.leads];
      })

      // ❌ DELETE
      .addCase(deleteLead.fulfilled, (state, action) => {
        state.leads = state.leads.filter(
          (lead) => lead.leadId !== action.payload
        );
      })

      // ⭐ PRIORITY
      .addCase(markPriority.fulfilled, (state, action) => {
        const index = state.leads.findIndex(
          (l) => l.leadId === action.payload.leadId
        );
        if (index !== -1) state.leads[index] = action.payload;
      })
      .addCase(unmarkPriority.fulfilled, (state, action) => {
        const index = state.leads.findIndex(
          (l) => l.leadId === action.payload.leadId
        );
        if (index !== -1) state.leads[index] = action.payload;
      })

      // 🔄 STATUS
      .addCase(updateLeadStatus.fulfilled, (state, action) => {
        const index = state.leads.findIndex(
          (l) => l.leadId === action.payload.leadId
        );
        if (index !== -1) state.leads[index] = action.payload;
      });
  },
});

export const { clearLeadError } = leadSlice.actions;
export default leadSlice.reducer;
