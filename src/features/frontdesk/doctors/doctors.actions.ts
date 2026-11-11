import { createAction, createAsyncActions } from "@/utils/store.utils";
import type { Department, DeskDoctor } from "./doctors.types";

export const fetchDepartments = createAsyncActions<void, Department[]>("frontdesk/doctors/fetchDepartments");

/** Payload: the date; succeeds with it so the answer lands under its day. */
export const fetchDeskDoctors = createAsyncActions<string, { date: string; doctors: DeskDoctor[] }>("frontdesk/doctors/fetch");

/** A token changes the sittings' counts: drops every day but reloads none (the pages showing one reload it). */
export const forgetDeskDoctors = createAction<void>("frontdesk/doctors/forget");
