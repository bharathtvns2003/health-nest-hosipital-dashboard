// The patient search page (contract §7: GET /api/doctor/patients/search).
export const PATIENTS_CONFIG = {
  /** Shortest query the backend accepts. */
  minQueryLength: 2,
  queryParam: "q",
  locale: "en-IN",
  labels: {
    title: "Patients",
    placeholder: "Name or phone number",
    search: "Search",
    note: "Only patients who have checked in with you appear here. A booking alone does not open a record.",
    prompt: "Search by at least 2 letters of a name, or part of a phone number.",
    loading: "Searching…",
    empty: "No patients of yours match “{query}”.",
    results: "{count} result(s)",
    noPhone: "No phone",
    visits: "{count} visit(s)",
    lastVisit: "last {date}",
    ageGender: "{age} {gender}",
  },
  errors: {
    default: "Couldn't search right now. Please try again.",
    QUERY_TOO_SHORT: "Type at least 2 characters.",
  },
} as const;
