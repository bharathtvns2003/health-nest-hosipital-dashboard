import { createAsyncState, createReducer, toPollRequest, toPollSuccess } from "@/utils/store.utils";
import { fetchDepartments, fetchDeskDoctors, forgetDeskDoctors } from "./doctors.actions";
import type { DeskDoctorsState } from "./doctors.types";

const initialState: DeskDoctorsState = { departments: createAsyncState([]), byDate: {} };

export const deskDoctorsReducer = createReducer(initialState, (on) => [
  on(fetchDepartments.request, (s) => ({ ...s, departments: { ...s.departments, status: "loading", error: null } })),
  on(fetchDepartments.success, (s, data) => ({ ...s, departments: { data, status: "succeeded", error: null } })),
  on(fetchDepartments.failure, (s, error) => ({ ...s, departments: { ...s.departments, status: "failed", error } })),
  // Polled: a reload only touches state when the data really changed.
  on(fetchDeskDoctors.request, (s, date) => ({
    ...s,
    byDate: { ...s.byDate, [date]: toPollRequest(s.byDate[date] ?? createAsyncState([])) },
  })),
  on(fetchDeskDoctors.success, (s, { date, doctors }) => ({
    ...s,
    byDate: { ...s.byDate, [date]: toPollSuccess(s.byDate[date] ?? createAsyncState([]), doctors) },
  })),
  // A failure doesn't say which day it was for: every load still in flight is marked failed.
  on(fetchDeskDoctors.failure, (s, error) => ({
    ...s,
    byDate: Object.fromEntries(
      Object.entries(s.byDate).map(([date, day]) => [date, day.status === "loading" ? { ...day, status: "failed", error } : day]),
    ) as DeskDoctorsState["byDate"],
  })),
  on(forgetDeskDoctors, (s) => ({ ...s, byDate: {} })),
]);
