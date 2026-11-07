import { createAsyncReducer } from "@/utils/store.utils";
import { fetchFacilities } from "./facility.actions";
import type { FacilityMembership } from "./facility.types";

export const facilityReducer = createAsyncReducer(fetchFacilities, [] as FacilityMembership[]);
