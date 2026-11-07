import { createAsyncActions } from "@/utils/store.utils";
import type { FacilityMembership } from "./facility.types";

export const fetchFacilities = createAsyncActions<void, FacilityMembership[]>("doctor/facility/fetch");
