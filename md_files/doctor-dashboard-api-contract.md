# CareContext — API Contract

Generated from the controllers and DTOs on `feat/doctor-analytics-search-labs`, which is the tip
of the stacked PR chain (#5 → #6 → #7 → #8 → #9 → #10 → #11 → #12 → #13 → #14 → #15 → #17) and
therefore contains every endpoint merged or in review. Every path, field name, status code and
error code below was read off the code, not designed ahead of it.

Companion file: `CareContext.postman_collection.json` in the repository root mirrors this document.
Its requests were executed in order against a live server while writing this, and all passed, so
the status codes and payloads below are observed rather than intended.

Sections 1 and 4 (facilities, staff enrolment, and the input rules for availability and overrides)
changed after that run. `scripts/functional_test.py` was updated with them and last run on 7 Oct 2026
against a local PostgreSQL built only from the migration files: 423 of its 450 checks pass, and the
other 27 are the file-upload flows, which need real S3 credentials that the local run did not have.
The Postman collection (104 requests) is arranged as one hospital visit, each request named after who
makes it and each folder naming the PR it exercises. It was run top to bottom on 7 Oct against a
local database: everything passes except the three file uploads and what depends on them, which need
real storage keys.

On 21 Oct 2026 every section was checked again, line by line, against the code on this branch, and
corrected where the code differs. Where the code has a known bug, this document describes what the
code does today and says so.

**New here?** Read "Who is who" in section 1 first, then section 2 (login), then the section for the
screen you are building. Section 19 lists what does not exist yet, which saves the most time.

## Table of Contents

1. [Conventions](#1-conventions)
2. [Auth and session](#2-auth-and-session)
3. [Consent and user profile](#3-consent-and-user-profile)
4. [Facilities, staff and availability](#4-facilities-staff-and-availability)
5. [Appointments and front desk](#5-appointments-and-front-desk)
6. [Doctor dashboard](#6-doctor-dashboard)
7. [Patient summary and doctor-scoped records](#7-patient-summary-and-doctor-scoped-records)
8. [Full history during a consultation](#8-full-history-during-a-consultation)
9. [Consultation and e-prescription](#9-consultation-and-e-prescription)
10. [Investigations and lab reports](#10-investigations-and-lab-reports)
11. [Schedule and slot blocking](#11-schedule-and-slot-blocking)
12. [Analytics](#12-analytics)
13. [AI summary (Mitra)](#13-ai-summary-mitra)
14. [Medicine master](#14-medicine-master)
15. [Patient app endpoints](#15-patient-app-endpoints)
16. [WebSocket events](#16-websocket-events)
17. [Error codes](#17-error-codes)
18. [Enum vocabularies](#18-enum-vocabularies)
19. [Known gaps and deploy notes](#19-known-gaps-and-deploy-notes)

---

## 1. Conventions

### Base URL

Local development runs on `http://localhost:8080`. There is no `/v1` prefix and no global `/api`
prefix: some routes start with `/api`, others (`/auth/*`, `/user/*`) do not. The exact prefix for
each route is given below; do not infer it.

### Success envelope

Most endpoints wrap their payload in `ApiResponse`, which omits null fields:

```json
{
  "status": "success",
  "message": "Optional human-readable note, usually absent",
  "data": { }
}
```

Read the payload from `data`. A few endpoints return a bare body instead of this envelope, and each
one is called out where it appears (`POST /api/prescriptions/upload`, `GET /api/prescriptions/{id}`,
`GET /api/prescriptions/{id}/medicines`, `POST /api/prescriptions/{id}/activate-reminders`,
`POST /api/slots/{slotId}/respond`, `POST /api/medicines/info`, and the device-token routes).

### Error envelope

Errors raised deliberately by the application carry a machine-readable code **in the `message`
field**, not in a field called `code`:

```json
{
  "status": "error",
  "message": "CONSULTATION_NOT_ACTIVE",
  "error": "This consultation is no longer in progress"
}
```

So a client switches on `body.message` and shows `body.error`.

Framework-level failures (bean validation, malformed JSON, a missing query parameter, a wrong path)
go through generic handlers that **have no code at all** — only prose:

```json
{
  "status": "error",
  "error": "Request validation failed: phone: must be E.164 formatted"
}
```

Several deliberate errors have no code either: a plain `400`, `403` ("You do not have permission to
access this resource.") or `404` thrown from a service, an unknown enum value in a JSON body (a `400`
"The request payload is malformed…"), an upload over the size limit, and the `409`s raised by the
database (a duplicate row, or two writes to the same row at once). Only the errors listed in section 17
carry a code.

Treat a missing `message` as "unexpected client error, show `error` verbatim".

### The two inconsistent error shapes

`JwtAuthFilter` rejects two things before the exception handlers run, so both answers use a different
structure and **do not** use the envelope above.

A malformed, expired or revoked access token is a `401`:

```json
{ "code": "TOKEN_INVALID", "data": null, "error": { "message": "Invalid access token", "details": null } }
```

An `X-Facility-Id` that is not a UUID (checked only when a Bearer token is present) is a `400`:

```json
{ "code": "INVALID_FACILITY_ID", "data": null, "error": { "message": "X-Facility-Id must be a UUID", "details": null } }
```

An HTTP interceptor that refreshes tokens must therefore treat a 401 as "token problem" based on the
status code, not on the body shape. An expired access token is `TOKEN_INVALID` here too;
`TOKEN_EXPIRED` comes only from `/auth/verify` and `/auth/token/refresh`.

### Auth header

```
Authorization: Bearer <accessToken>
```

Every route requires it except `POST /auth/verify`, `POST /auth/token/refresh`, `/ws/**`,
`/fcm-tester.html` and `/firebase-messaging-sw.js`. There is no role annotation on the controllers:
role enforcement happens inside the services, so a patient token calling a doctor route gets
`403 WRONG_ROLE` rather than a 401.

Note that **omitting the header entirely also gives 403, not 401** — no authentication entry point
is configured, so Spring Security rejects the anonymous request as forbidden. Only a *malformed or
expired* token produces a 401. A client should therefore treat 401 as "refresh the token" and 403 as
"do not retry".

### Admin header

Creating a facility (`POST /api/facilities`) and suspending or restoring one
(`PATCH /api/facilities/{facilityId}/status`) additionally need:

```
X-Admin-Key: <ADMIN_API_KEY from .env>
```

Without it the call fails with `403 ADMIN_KEY_REQUIRED`. If `ADMIN_API_KEY` is not set on the server,
both calls always fail that way. Never ship this key to a browser: facilities are managed by the
platform operator. Those two calls are the key's only uses; everything inside a facility is done by that
facility's own admin with an ordinary login.

### Facility header

```
X-Facility-Id: <facilityId>
```

A doctor can work at more than one facility, and has a separate staff profile (and `staffId`) at each.
A doctor at **one** facility never needs this header. A doctor at several must send it on the
`/api/doctor/*` routes, `/api/staff/profiles/me` and `/user/me`, to say which facility the request is
for; without it those routes answer `403 WRONG_ROLE` (and `/user/me` reports `staffId: null`). It
matters on every doctor-scoped patient route too (`/api/health-profiles/{patientId}/…` and section 7):
there a missing header gives `403 ACCESS_DENIED`, and only the patient's check-ins with the doctor at the
named facility count. A value that is not a UUID is `400 INVALID_FACILITY_ID` on any route, in the
filter-style body shown above. Routes that already carry a `staffId` or `facilityId` in the path ignore it. `GET /api/facilities/mine` lists the facilities to choose from.

### Who is who

| Actor | How they come to exist | What they can do |
| --- | --- | --- |
| **Patient** | Automatically, the first time a phone number logs in through `POST /auth/verify` | Manage their own profile and their family's profiles, allergies, conditions, prescriptions and reminders; book, cancel and check in to appointments |
| **Facility admin** | Named when the platform operator creates the facility, or enrolled later by an existing admin of that facility | Enrol, list and deactivate the staff of **their own facility**; change any of its doctors' profiles, weekly hours and overrides |
| **Front desk** | Enrolled at a facility by that facility's admin, by phone number | Change the weekly hours and date overrides of **that facility's** doctors. Patient-facing actions are not built yet |
| **Doctor** | Enrolled at a facility by that facility's admin, by phone number | Manage their own profile, weekly hours, overrides and presence status at that facility; see and treat patients who have checked in with them |
| **Platform operator** | Not a user. Anyone who holds `ADMIN_API_KEY` and sends it as `X-Admin-Key` | Create a facility together with its first admin; suspend or restore a facility. Nothing else |

How the pieces fit:

- **A staff profile is one person's role at one facility.** `StaffType` is `DOCTOR`, `FACILITY_ADMIN`
  or `FRONT_DESK`.
  The same account can hold several profiles: a doctor at two facilities has two, and a doctor who also
  runs their facility has a `DOCTOR` and a `FACILITY_ADMIN` profile there.
- **Everything a doctor has is per facility**, because it hangs off the `staffId`: fee, room, slot
  length, weekly hours, overrides, presence, appointments, queue and analytics.
- **People are enrolled by the phone number they log in with.** If nobody has logged in with that
  number yet, the account is created on the spot, and the person gets access the first time they
  complete the normal OTP login. Nobody is sent a password or an invitation.
- **Front desk can be enrolled and can manage doctors' schedules, and nothing else yet.** `FRONT_DESK`
  is a staff type, so an admin can add reception staff and they can log in. They may change the weekly
  hours and date overrides of doctors at their own facility. Registering patients, checking them in
  and recording vitals on a patient's behalf are not built; where older documents say "front desk",
  those calls are still made by the patient or the doctor.
- **Roles that do not exist yet:** pharmacy and lab. Each will be a new `StaffType`, and a lab or a
  pharmacy will be a facility of its own type.
- **The `role` on an account is coarse.** It is `PATIENT` or `DOCTOR` and only says whether the
  account has ever been enrolled as a doctor. A facility admin who is not a doctor keeps `PATIENT`.
  What someone may actually do is decided by their staff profiles, so a client should read
  `GET /api/facilities/mine`, not the role.

An account has one role, but a doctor is still a person: a doctor's account keeps full access to its
own patient profile, prescriptions and reminders. A doctor who has never completed patient onboarding
simply has no patient profile yet, and the patient routes answer `403 PROFILE_INCOMPLETE` until they do.

### Dates, times and time zone

| Kind | Format | Example |
| --- | --- | --- |
| Date | `yyyy-MM-dd` | `2026-10-03` |
| Time of day | `HH:mm:ss` | `09:30:00` |
| Timestamp | ISO-8601 instant, UTC | `2026-10-03T04:12:55.371Z` |

The doctor dashboard, analytics, history and slot blocking resolve "today" in `Asia/Kolkata` (IST).
The other date checks (a future date of birth, `reportedDate`, `diagnosedDate`) use the server's own
zone, which is UTC in the Docker image, so between 00:00 and 05:30 IST today's IST date is rejected as
being in the future. Timestamps are serialised as UTC instants, so a browser must convert before
displaying.

### CORS

Allowed origins come from `carecontext.cors.allowed-origins` and default to
`http://localhost:5173,http://localhost:3000`; in production they come from the `CORS_ALLOWED_ORIGINS`
environment variable, which has no default. A deployed frontend domain has to be added there or the
browser will block every call. Credentials are allowed, all request headers are permitted, the methods
are `GET`, `POST`, `PUT`, `PATCH`, `DELETE` and `OPTIONS`, and preflights are cached for 1 hour.

### Upload limits

10 MB per file and 50 MB per request, enforced by Spring. Exceeding either is a `400` with no code and
`error: "Uploaded file exceeds the maximum allowed size."` (there is no `413`). Every upload route takes
the form field name `files` and accepts only `application/pdf`, `image/jpeg` and `image/png`.

The consultation and investigation uploads (sections 9 and 10) also require 1 to 5 non-empty files whose
bytes really are that type: `400 INVALID_FILES` and `400 INVALID_FILE_TYPE`. The patient's
`POST /api/prescriptions/upload` checks only the declared type, has no file-count limit, and answers
with its own bare body (section 15).

---

## 2. Auth and session

Login is a two-step flow. The client obtains a phone OTP **through the Firebase SDK**, not through
this backend — there is no `otp/send` endpoint. It then exchanges the resulting Firebase ID token
here for the application's own JWT pair.

### POST /auth/verify

Public.

```json
{
  "firebaseToken": "<Firebase ID token>",
  "phone": "+919001234567",
  "provider": "firebase",
  "purpose": "LOGIN"
}
```

`phone` must be E.164 (`^\+[1-9]\d{7,14}$`). `provider` must be `firebase` (any case); anything else is
`400 INVALID_PROVIDER`. `purpose` must not be blank but is not otherwise checked. A bad or expired
Firebase token is `401 TOKEN_INVALID` / `401 TOKEN_EXPIRED`. The phone inside the verified token must
match the `phone` field, otherwise `409 PHONE_MISMATCH`.

**200** — `data`:

```json
{
  "accessToken": "eyJhbGciOi...",
  "refreshToken": "9f1c...",
  "isNewUser": true,
  "user": { "userId": "a1b2...", "phone": "+919001234567", "fullName": null, "role": "PATIENT" }
}
```

`fullName` is null until `PATCH /user/profile`. `isNewUser` means "this account has no own patient
profile yet", not "this account was just created".

Every new account is created with `role: "PATIENT"`. An account becomes a `DOCTOR` when a facility
admin enrols it as one (section 4). **The role is baked into the JWT**, so a doctor who was logged in
at that moment gets the new role on their next `POST /auth/token/refresh` or login; the doctor routes
themselves are decided by the staff profile, not by the role.

Failed attempts are throttled with `429 RATE_LIMITED`: at most 10 per phone number and 30 per IP address
in a rolling hour, checked before the token is verified. A successful login clears both counters. The
counters live in the server's memory, so they reset on restart and are not shared between servers.

**Local development:** `carecontext.auth.firebase.dev-mode=true` installs a stub verifier that
accepts `"firebaseToken": "dev:+919001234567"` (or `test:+919001234567`) — the literal prefix followed
by the same phone number. This is how the Postman collection and the functional suite log in without Firebase.
It is off in production. Once [PR #19](https://github.com/carecontext/Backend/pull/19) merges, the stub
only loads under the `dev` profile: `dev-mode=true` with any other profile fails startup, and a plain
`java -jar` no longer defaults to `dev`.

### POST /auth/token/refresh

Public. `{ "refreshToken": "..." }` →
`data: { "accessToken": "...", "refreshToken": "...", "expiresIn": 900 }`.

Refresh tokens rotate: the old one is invalidated, so store the new one. Reuse of a consumed token
gives `401 TOKEN_REVOKED`; an unknown one `401 TOKEN_INVALID`; an expired one `401 TOKEN_EXPIRED`. A
refresh token lives 30 days.

### POST /auth/logout

Requires both the `Authorization` header and `{ "refreshToken": "..." }` in the body.
`data: { "success": true }`. An unknown refresh token is `404 TOKEN_NOT_FOUND`; one belonging to another
user is `403 TOKEN_OWNERSHIP`. Logging out with an already-revoked token still succeeds. The access token
is not invalidated and stays valid until it expires (up to 900 seconds), so discard it on the client.

### GET /user/me

The call a client makes on launch to decide where to route the user. `data`:

```json
{
  "userId": "a1b2...", "phone": "+919001234567", "fullName": "Akash M.",
  "role": "DOCTOR", "patientId": null, "staffId": "c3d4...",
  "consentGranted": true, "profileComplete": true
}
```

`staffId` is the caller's doctor profile in the facility they are acting in (see "Facility header") and is
the id every `/api/doctor/*` route works with. It is null for patients, for facility admins who are not
doctors, and for a doctor at several facilities who did not send `X-Facility-Id`.
`patientId` is the self health profile and is null until the patient profile is completed;
`profileComplete` reflects the same condition, and patient-scoped routes return
`403 PROFILE_INCOMPLETE` while it is false. `consentGranted` is true once `HEALTH_DATA_POLICY` has ever
been granted; a later revoke does not make it false.

---

## 3. Consent and user profile

### POST /user/consents

```json
{ "type": "HEALTH_DATA_POLICY", "action": "GRANTED", "version": "2026-v1" }
```

`type` is one of `HEALTH_DATA_POLICY`, `TERMS_OF_SERVICE`, `PRIVACY_POLICY`,
`SHARE_HISTORY_WITH_DOCTORS`. `action` is `GRANTED` or `REVOKED`. Both are trimmed and
case-insensitive. An unknown value is `400 INVALID_CONSENT`. All three fields are required (a blank one
is a code-less `400`), and `version` is checked first, so a wrong version wins over a wrong type.

**`version` must equal the server's active consent version exactly**, which comes from
`carecontext.auth.consent-version` and is currently `2026-v1`. Any other string, including a
plausible-looking `"1.0"`, is `400 VERSION_MISMATCH`. Hard-coding it in a client is a trap; read it
from configuration on both sides, or expect to redeploy the client when the policy version changes.

`data: { "consentId": "...", "type": "...", "action": "...", "version": "2026-v1", "recordedAt": "..." }`

Each call appends a row; the latest row for a type decides whether that consent currently holds. The
client's IP and `User-Agent` are recorded automatically for the audit trail.

`SHARE_HISTORY_WITH_DOCTORS` is the consent that unlocks section 8 and widens the Mitra summary. It
is granted by the **patient**, on their own account.

### PATCH /user/profile

Creates or updates the patient's own health profile, which is what mints `patientId`.

```json
{
  "fullName": "Akash M.",
  "dateOfBirth": "1998-04-12",
  "gender": "MALE",
  "bloodGroup": "O+",
  "emergencyContactName": "Priya M.",
  "emergencyContactPhone": "+919812345678"
}
```

`fullName`, `dateOfBirth` and `gender` are required (a missing one is a code-less `400`).
`gender` ∈ `MALE|FEMALE|OTHER`, case-insensitive (`400 INVALID_GENDER`). `bloodGroup` must match
`^(A|B|AB|O)[+-]$`. `emergencyContactName` is at most 100 characters and `emergencyContactPhone` 15;
the phone is not format-checked. A `dateOfBirth` in the future or more than 120 years ago is
`400 INVALID_DOB` (see section 1 on the time zone of "future"). An optional field that is omitted or
null keeps its stored value; there is no way to clear it.

**Consent must be recorded first.** Calling this before a `HEALTH_DATA_POLICY` `GRANTED` has ever been
recorded is `422 CONSENT_REQUIRED` (a later revoke does not block it). Note the status: the same code
appears as a `403` on the section 8 history routes, so branch on the status as well as the code.

`data`: `{ userId, patientId, fullName, dateOfBirth, gender, bloodGroup, emergencyContactName,
emergencyContactPhone, isProfileComplete, updatedAt }`. `isProfileComplete` is always `true` here, and
`updatedAt` may show the previous update's time.

A doctor also calls this once — it is how their `fullName` gets onto the user record — and it is
gated by their own consent in exactly the same way.

### Patient records on the account — GET /api/health-profiles

One phone number can hold several patient records: the owner's own, and dependants registered under
that number (a child, or a parent with no phone). This returns all of them for the signed-in account,
the owner's own record first. `data` is an array:

```json
[
  { "patientId": "...", "firstName": "Arun", "lastName": "Kumar", "dateOfBirth": "1990-01-01",
    "gender": "MALE", "relationship": "SELF", "isSelf": true },
  { "patientId": "...", "firstName": "Raman", "lastName": "Kumar", "dateOfBirth": null,
    "gender": null, "relationship": "PARENT", "isSelf": false }
]
```

`relationship` ∈ `SELF|SPOUSE|CHILD|PARENT|OTHER`. The list is empty before the owner has set up
their profile, and holds only dependants (no `isSelf` entry) when relatives were registered on the
number first: the app should then take the owner through profile setup, not show a relative's record
as theirs. Nothing creates a dependant's record yet; front desk registration will.

### Allergies and conditions — /api/health-profiles

Access: the account that owns the record (the patient themselves, or the phone's owner for a
dependant), or a doctor with an appointment **the patient has checked in to**
(status `CHECKED_IN`, `WAITING`, `IN_PROGRESS` or `COMPLETED`). A booking alone does not count, and
nor do cancelled or no-show appointments. Anyone else gets `403 ACCESS_DENIED`. The same rule governs
every doctor-scoped patient endpoint in section 7. **The doctor reads, with one exception:** the two
`GET` lists, plus `POST /{patientId}/allergies` for an allergy found during the visit. That allergy
is stored under the doctor's name (`recordedByStaffId`, `recordedByName` in every allergy response;
both `null` when the patient's own account added it) and written to the audit log. Removing an
allergy, and everything on conditions, belongs to the owning account: a doctor gets
`403 ACCESS_DENIED`.

| Method | Path | Body / notes |
| --- | --- | --- |
| POST | `/{patientId}/allergies` | `{allergenName, allergenType, severity?, reaction?, reportedDate?}` → **201** |
| GET | `/{patientId}/allergies` | list |
| DELETE | `/allergies/{allergyId}` | soft delete |
| POST | `/{patientId}/conditions` | `{conditionName, diagnosedDate?, status?, notes?}` → **201** |
| GET | `/{patientId}/conditions` | list |
| PATCH | `/conditions/{conditionId}` | any subset of the POST fields; only the fields sent change |
| DELETE | `/conditions/{conditionId}` | soft delete |

Both lists return active records only. A removed allergy or condition is kept in the database as
history (`is_active = false`) but is no longer returned. A removed condition answers
`404 CONDITION_NOT_FOUND` to a later `PATCH` or `DELETE`, and a removed allergy
`404 ALLERGY_NOT_FOUND` to a second `DELETE`. `reportedDate` and `diagnosedDate` cannot be in the
future. `conditionName` is required on create and,
when sent on update, must not be blank. `allergenName` and `conditionName` are at most 150
characters, `reaction` 255 and `notes` 2000. A `patientId` that does
not exist is `403 ACCESS_DENIED`, the same as someone else's: nobody owns it.

`allergenType` ∈ `DRUG|FOOD|ENVIRONMENTAL`, `severity` ∈ `MILD|MODERATE|SEVERE`,
condition `status` ∈ `ACTIVE|RESOLVED|MANAGED` and defaults to `ACTIVE`. An unknown enum value is a
code-less `400` (section 1).

Responses, in `data`:

- Allergy: `{ allergyId, allergenName, allergenType, severity, reaction, reportedDate, isActive,
  recordedByStaffId, recordedByName }`; the optional fields may be null. The list has no defined order.
- Condition: `{ conditionId, conditionName, diagnosedDate, status, notes }` (no `isActive`); the list is
  newest first. `PATCH` returns **200** with the condition.
- Both `DELETE`s return **200** `{ "status": "success", "message": "Allergy removed" }` (or
  `"Condition removed"`) with no `data`.

---

## 4. Facilities, staff and availability

### POST /api/facilities

Requires `X-Admin-Key`. The operator-only call that opens a facility and names its first admin.

```json
{
  "name": "CareContext Hospital",
  "type": "HOSPITAL",
  "address": "12 MG Road, Bengaluru",
  "phone": "+918040001234",
  "adminPhone": "+919900000077",
  "adminName": "Asha Rao",
  "adminIsDoctor": false
}
```

`name`, `type` (`HOSPITAL` or `CLINIC`), `adminPhone` (E.164) and `adminName` are mandatory. `name` is at
most 150 characters, `address` 255, `phone` 15 and `adminName` 100; breaking one is a `400` naming the
field. **201**
with `{ "facilityId", "name", "type", "address", "phone", "status" }`. The admin's account is created
if that phone number has never logged in.

`adminIsDoctor` may be left out. Send `true` for a clinic run by its own doctor: the same person then
gets a `DOCTOR` profile as well as the admin one, in this one call, and logs in to both the staff
screens and the doctor screens.

### GET /api/facilities/mine

Every facility the caller works at and in what role. The web app's first call after login.

```json
[
  { "facilityId": "...", "facilityName": "CareContext Hospital", "facilityStatus": "ACTIVE", "staffId": "...", "staffType": "FACILITY_ADMIN" },
  { "facilityId": "...", "facilityName": "CareContext Hospital", "facilityStatus": "ACTIVE", "staffId": "...", "staffType": "DOCTOR" }
]
```

An empty list means the caller is a patient only. A `facilityStatus` of `INACTIVE` means the facility
is suspended: the entry is still listed so the app can say why, but none of that job's routes work.

### POST /api/facilities/{facilityId}/staff

Facility admin of that facility only; anyone else gets `403 ACCESS_DENIED`, including the holder of the
admin key. Adds a person to the facility.

```json
{
  "staffType": "DOCTOR",
  "phone": "+918001234567",
  "fullName": "Dr. Riya Nair",
  "specialty": "Cardiology",
  "registrationNo": "KA-12345",
  "qualification": "MBBS, MD",
  "experienceYears": 9,
  "consultationFee": 600,
  "roomNumber": "2B",
  "email": "riya@example.com",
  "languages": "English, Hindi, Kannada",
  "slotDurationMinutes": 30,
  "vitalsTemplate": null
}
```

`staffType` (`DOCTOR`, `FACILITY_ADMIN` or `FRONT_DESK`), `phone` and `fullName` are mandatory; the rest only mean
something for a doctor. `phone` is the number the person logs in with, in E.164. `slotDurationMinutes`
defaults to 30 and drives the slot grid in section 11. **201** with the full profile.

The full profile is `staffId`, `userId`, `facilityId`, `staffType`, `fullName`, `specialty`,
`registrationNo`, `qualification`, `experienceYears`, `consultationFee`, `roomNumber`, `phone`, `email`,
`languages`, `slotDurationMinutes`, `vitalsTemplate`, `status` (`ACTIVE|ON_LEAVE|INACTIVE`) and
`currentStatus`. It has no `facilityName`, and `digitalSignature` (accepted on `PATCH`) is never returned.

- The same role at the same facility twice is `409 STAFF_PROFILE_EXISTS`. Two enrolments racing each
  other can instead give a `409` with no code (section 1).
- Enrolling someone who was deactivated earlier reuses their old profile and `staffId`. Its fields are
  replaced by this request: an omitted field is cleared, except `slotDurationMinutes`, which keeps its old
  value. Their earlier weekly hours and overrides are still there.
- Every enrolment starts presence at `OFFLINE`.
- Enrolling a doctor flips the account's role to `DOCTOR`. If that person is logged in, their access
  token is now stale and they must log in again.

Field rules, on enrolment and on `PATCH`. Breaking one is a `400` naming the field:

| Field | Rule |
| --- | --- |
| `fullName`, `specialty` | at most 100 characters; `fullName` cannot be blank |
| `registrationNo`, `roomNumber` | at most 50 |
| `qualification`, `email` | at most 255; `email` must look like an email address |
| `phone` | E.164 on enrolment, at most 14 digits after the `+` (the same holds for `adminPhone`); on `PATCH` it is the contact number, at most 15 characters |
| `experienceYears` | 0 to 80 |
| `languages` | at most 500 characters |
| `consultationFee` | zero or more, at most 8 digits before the point and 2 after |
| `slotDurationMinutes` | 1 to 240 |
| `vitalsTemplate` | a string containing a JSON **array**; anything else is `400 INVALID_VITALS_TEMPLATE` |

`vitalsTemplate` is the doctor's list of which vitals should be captured for their patients (blood
pressure, pulse and so on). The front desk screen reads it from
`GET /api/staff/profiles/{staffId}/vitals-template` → `{ "staffId", "vitalsTemplate" }`, which answers
the doctor and the admin and front desk of the doctor's facility (`403 ACCESS_DENIED` for anyone
else; it is not part of the public profile). The server checks only that it is a JSON array: the
shape of each entry is for the two screens to agree, and `POST /api/vitals` does not check readings
against it.

### The rest of /api/facilities

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/facilities/{facilityId}/staff` | facility admin only; every profile at the facility, deactivated ones included |
| DELETE | `/api/facilities/{facilityId}/staff/{staffId}` | facility admin only; deactivates (the row is kept). An admin removing their own admin profile is `409 CANNOT_DEACTIVATE_SELF`; a profile of another facility is `404 STAFF_PROFILE_NOT_FOUND` |

A deactivated doctor can no longer use the doctor routes, cannot be booked, and their public profile
answers `404`.

### PATCH /api/facilities/{facilityId}/status?status=INACTIVE

Requires `X-Admin-Key`. Suspends a facility, or restores it with `status=ACTIVE`. **200** with the
facility; an unknown id is `404 FACILITY_NOT_FOUND`.

While a facility is `INACTIVE`, every staff profile there counts for nothing: its doctors get
`403 WRONG_ROLE` on the doctor routes, its admin and front desk get `403 ACCESS_DENIED`, nobody can
change its schedules, its doctors cannot be booked and their public profiles answer `404`. Nothing is
deleted, other facilities are unaffected, and restoring it brings everything back as it was.

### The rest of /api/staff

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/staff/profiles/me` | the calling doctor's own profile at the facility they are acting in; `403 WRONG_ROLE` for anyone who is not a doctor there |
| GET | `/api/staff/profiles/{staffId}` | any signed-in user; returns the **public shape** below — use `/me` for your own full profile |
| PATCH | `/api/staff/profiles/{staffId}` | any subset of the enrolment fields except `staffType`, plus `digitalSignature`; the profile's owner (any staff type) or their facility admin. Anyone else, and any id that is not an active profile, gets `403 ACCESS_DENIED` |
| PUT | `/api/staff/profiles/{staffId}/availability` | replaces the whole weekly pattern; the doctor, their facility admin or its front desk |
| GET | `/api/staff/profiles/{staffId}/availability` | |
| POST | `/api/staff/profiles/{staffId}/overrides` | **201**, a one-off change to a specific date; the doctor, their facility admin or its front desk |
| GET | `/api/staff/profiles/{staffId}/overrides?from=&to=` | both dates required; no limit on the range, and `from` after `to` simply returns nothing |
| DELETE | `/api/staff/overrides/{overrideId}` | the doctor, their facility admin or its front desk (`403 ACCESS_DENIED` otherwise); unknown id `404 OVERRIDE_NOT_FOUND`; past overrides can be deleted. **200**, message `"Override deleted"`, no `data` |
| PATCH | `/api/staff/profiles/{staffId}/status?status=AVAILABLE` | presence indicator; the doctor only. A non-doctor calling it on their own profile gets `404 STAFF_PROFILE_NOT_FOUND`. **200**, message `"Status updated"`, no `data` |

`DELETE /api/facilities/{facilityId}/staff/{staffId}` likewise answers **200** with message
`"Staff member deactivated"` and no `data`.

PUT and GET availability both answer **200** with an array of
`{ availabilityId, dayOfWeek, isWorkingDay, startTime, endTime }`, sorted by day, then start time.
`"slots": []` clears the whole week. An override is returned as
`{ overrideId, overrideDate, overrideType, startTime, endTime, reason, notified }`.

Availability body — `dayOfWeek` is 0 = Sunday through 6 = Saturday:

```json
{
  "slots": [
    { "dayOfWeek": 1, "isWorkingDay": true, "startTime": "09:00:00", "endTime": "17:00:00" },
    { "dayOfWeek": 0, "isWorkingDay": false, "startTime": "00:00:00", "endTime": "00:00:00" }
  ]
}
```

Availability rules:

| Rule | Otherwise |
| --- | --- |
| A working day needs both times, with `startTime` before `endTime` | `400 INVALID_TIME_RANGE` |
| Blocks on the same day must not overlap. Several blocks per day are fine (a split shift) | `400 OVERLAPPING_BLOCKS` |
| A day off (`isWorkingDay: false`) must be the only entry for that day | `400 OVERLAPPING_BLOCKS` |
| `dayOfWeek` is 0 to 6, and no entry in `slots` is `null` | `400` validation error |

Always send `dayOfWeek` and `isWorkingDay` on every entry. Both are plain number and boolean fields, so a
missing or `null` value is not rejected: it is read as `0` (Sunday) and `false` (day off).

A day off needs no times. Any that are sent are ignored and it comes back as `00:00:00`–`00:00:00`,
because the columns cannot be empty. A shift that ends exactly at midnight (`23:00`–`00:00`) is
refused as an inverted range; use `23:59`.

Override body: `{ "overrideDate": "2026-10-10", "overrideType": "DAY_OFF", "reason": "Conference" }`,
plus `startTime` and `endTime` (`HH:mm:ss`) for the timed types,
with `overrideType` ∈ `DAY_OFF|MODIFIED_HOURS|EXTRA_HOURS`. `currentStatus` ∈
`AVAILABLE|IN_CONSULTATION|AWAY|OFF_TODAY|OFFLINE`.

Override rules:

| Rule | Otherwise |
| --- | --- |
| `DAY_OFF` takes no `startTime` or `endTime` | `400 INVALID_TIME_RANGE` |
| `MODIFIED_HOURS` and `EXTRA_HOURS` need both, with start before end | `400 INVALID_TIME_RANGE` |
| `overrideDate` is today or later | `400 INVALID_OVERRIDE_DATE` |
| A day off is the only override on its date, and timed overrides on one date do not overlap | `409 OVERRIDE_CONFLICT` |
| `EXTRA_HOURS` must not overlap the doctor's usual hours on that weekday (they are added to them). `MODIFIED_HOURS` replaces the usual hours and may cover anything | `409 OVERRIDE_CONFLICT` |
| `reason` is at most 255 characters | `400` validation error |

To change an override, delete it and create a new one; there is no update call.

Who can change what:

| What | The doctor | Their facility's admin | Their facility's front desk | Anyone else |
| --- | --- | --- | --- | --- |
| Weekly hours and date overrides | Yes | Yes | Yes | `403 ACCESS_DENIED` |
| Profile (fee, room, name and so on) | Yes | Yes | No | `403 ACCESS_DENIED` |
| Presence status | Yes | No | No | `403 ACCESS_DENIED` |

Another doctor at the same facility counts as "anyone else": one doctor cannot change a colleague's
hours. A facility admin's profile has no schedule: the schedule calls
answer `404 STAFF_PROFILE_NOT_FOUND` for it.

Who can read what: `GET /profiles/{staffId}`, `GET .../availability` and `GET .../overrides` are open
to any signed-in user so that a patient can see who a doctor is and when they work. All three answer
`404 STAFF_PROFILE_NOT_FOUND` for a doctor who has been deactivated, for a doctor at a suspended
facility, and for a staff id that is not a doctor.

The public shape of a profile is `staffId`, `facilityId`, `facilityName`, `staffType`, `fullName`,
`specialty`, `registrationNo`, `qualification`, `experienceYears`, `consultationFee`, `roomNumber`,
`languages`, `slotDurationMinutes`, `status` and `currentStatus`. The doctor's `userId`, `phone`,
`email` and `vitalsTemplate` appear only on `/me`, on the facility admin's staff list and on the
responses to writes. An override's `reason` is returned only to those who may change the schedule;
everyone else gets `null`.

Two writes at the same instant are safe. Schedule saves and overrides for one doctor run one after
the other, so the stored week is exactly one of the weeks that were sent. Two edits to the same
profile do not overwrite each other: the later one is refused with a `409` that has no code, only
`error` prose, and should be retried after reloading.

Every facility and staff write except the presence status is recorded in `audit_logs`, with the
account that did it and the before and after values: `FACILITY_CREATED`, `FACILITY_STATUS_CHANGED`, `STAFF_PROFILE_CREATED`,
`USER_ROLE_CHANGED`, `STAFF_PROFILE_UPDATED`, `STAFF_DEACTIVATED`, `STAFF_AVAILABILITY_UPDATED`,
`STAFF_OVERRIDE_CREATED` and `STAFF_OVERRIDE_DELETED`.

---

## 5. Appointments and front desk

### POST /api/appointments

```json
{
  "patientId": "...", "doctorId": "<staffId>",
  "scheduledDate": "2026-10-03", "scheduledTime": "09:30:00",
  "appointmentType": "IN_PERSON", "chiefComplaint": "Chest tightness for 3 days"
}
```

Callable by the patient for themselves, or by the doctor for their own calendar. **201** with:

```json
{
  "appointmentId": "...", "patientId": "...", "patientName": "Akash M.",
  "doctorId": "...", "doctorName": "Dr. Riya Nair",
  "appointmentType": "IN_PERSON", "status": "SCHEDULED",
  "scheduledDate": "2026-10-03", "scheduledTime": "09:30:00",
  "chiefComplaint": "Chest tightness for 3 days",
  "queueNumber": 1, "checkedInAt": null, "createdAt": "2026-10-03T03:55:10Z"
}
```

`patientId`, `doctorId`, `scheduledDate` and `scheduledTime` are required. `appointmentType` is optional,
defaults to `IN_PERSON` and has no other value. `chiefComplaint` is at most 1000 characters.

Booking is serialised per doctor and day, so the conflict cases are reliable. The checks run in this
order:

| Condition | Response |
| --- | --- |
| Caller is neither the patient's account nor the doctor themselves | `403 ACCESS_DENIED` |
| Doctor inactive, at a suspended facility, or the id is not a doctor | `404 DOCTOR_NOT_FOUND` |
| Patient record does not exist | `404 PATIENT_NOT_FOUND` |
| Date before today (server zone, section 1). A past time on today's date is **not** refused | `400 INVALID_DATE` |
| Outside the doctor's availability or on a day off | `400 OUTSIDE_WORKING_HOURS` |
| Time is not on the slot grid | `400 INVALID_SLOT_TIME` |
| Slot blocked by the doctor (section 11) | `409 SLOT_BLOCKED` |
| Slot already taken | `409 SLOT_ALREADY_BOOKED` |

The slot grid starts at the start of each availability or override window and steps by the doctor's
`slotDurationMinutes`; a slot must end inside its window, and its seconds must be `0`. A slot whose
appointment was `CANCELLED` or a `NO_SHOW` can be booked again.

`queueNumber` is assigned at booking: one more than the highest that day for this doctor, cancelled
bookings included. It follows booking order, not appointment time, and numbers are never reused.

### PATCH /api/appointments/{appointmentId}/check-in

**The patient (or their account owner) only** — the patient app's "I've arrived" action. The
appointment's own doctor, other doctors and other patients all get `403 ACCESS_DENIED`. This is
deliberate: check-in is what opens the patient's record to the doctor, so a doctor who booked a
patient cannot unlock that record themselves. Walk-ins without the app have no path yet.

Moves `SCHEDULED → CHECKED_IN`, stamps `checkedInAt`, pushes a queue event over WebSocket, **and triggers Mitra
summary generation in the background** (section 13). Wrong current status is
`400 INVALID_APPOINTMENT_STATUS`; an unknown id is `404 APPOINTMENT_NOT_FOUND`. The date is not checked:
any `SCHEDULED` appointment can be checked in, including one booked for a later day.

### The rest

| Method | Path | Notes |
| --- | --- | --- |
| PATCH | `/api/appointments/{appointmentId}/cancel` | either party; only while `SCHEDULED`, `CHECKED_IN` or `WAITING`. Once the consultation has started, or the visit is completed, cancelled or a no-show, it is `400 INVALID_APPOINTMENT_STATUS` |
| GET | `/api/appointments/{appointmentId}` | either party |
| GET | `/api/appointments/doctor/{doctorId}?date=yyyy-MM-dd` | self only (facility admin and front desk get `403 ACCESS_DENIED`); `date` required. Every status, cancelled and no-show included, ordered by time |

### POST /api/vitals

Taken at the desk before the consultation. Who may record:

- **Front desk and the admin of the facility where the visit's doctor works, and that facility's
  doctors**, for a visit that has not ended (`SCHEDULED`, `CHECKED_IN`, `WAITING` or `IN_PROGRESS`).
  `appointmentId` is then required. They need no access to the patient's record.
- The account that owns the patient record, and any doctor with whom the patient has a checked-in,
  waiting, in-progress or completed appointment (the access rule of section 7), with or without an
  `appointmentId`.

Anyone else gets `403 ACCESS_DENIED`. Front desk and admin also get `403 ACCESS_DENIED`, not a `404` or a
`400`, when `appointmentId` is missing, does not exist, belongs to another patient, or is a visit that
has ended. The fields to show come from the doctor's list:
`GET /api/staff/profiles/{staffId}/vitals-template` (section 4). `readings` is a **JSON string**, not an object —
the server stores it as JSONB and hands it back verbatim, so the client parses it a second time.

```json
{
  "patientId": "...",
  "appointmentId": "...",
  "readings": "{\"bp\":\"128/82\",\"pulse\":72,\"spo2\":98,\"temp\":98.4,\"weight\":74}"
}
```

**201** with `{ "vitalId", "patientId", "appointmentId", "readings", "recordedAt" }`.

| Condition | Response |
| --- | --- |
| `readings` is blank | `400`, prose only |
| `readings` is not a JSON object (a list, a plain string, not JSON) | `400 INVALID_READINGS` |
| `readings` is longer than 4000 characters | `400`, prose only |
| `appointmentId` is not a visit of that same patient, or does not exist (callers with access to the patient's record; checked after `INVALID_READINGS`) | `404 APPOINTMENT_NOT_FOUND` |

`appointmentId` may be left out. Saving vitals for a visit that is `CHECKED_IN`, `WAITING` or
`IN_PROGRESS` regenerates its Mitra summary in the background (section 13).

`GET /api/vitals/appointment/{appointmentId}` returns the vitals of one visit, newest first. Front desk,
the admin and the doctors of the visit's facility can read it whatever the visit's status; the record's
owner and the patient's treating doctors can read it too. An unknown id is `404 APPOINTMENT_NOT_FOUND`.
This is as far as front desk sees.

`GET /api/vitals/patient/{patientId}?limit=6` returns the patient's history, newest first, to the
owning account and the patient's treating doctors only (section 7); `limit` is kept between 1 and 50.
Front desk gets `403`: they never see medical history. There is no agreed schema
for the keys inside `readings`; the frontend and whoever logs vitals must agree on them separately.

---

## 6. Doctor dashboard

All three resolve the doctor from the token, so there is no id in the path. A caller without a
doctor profile gets `403 WRONG_ROLE`.

### GET /api/doctor/dashboard/stats

```json
{ "patientsToday": 12, "waiting": 3, "avgConsultTimeSeconds": 842.5 }
```

`patientsToday` counts today's appointments that are not `CANCELLED` or `NO_SHOW` (booked ones
included). `waiting` counts those in `CHECKED_IN` or `WAITING`. `avgConsultTimeSeconds` is the average of
the consultations completed among those started today (IST), and `0.0` when there are none.

### GET /api/doctor/dashboard/queue

Today's appointments in `SCHEDULED`, `CHECKED_IN`, `WAITING` or `IN_PROGRESS`, sorted by `queueNumber`.
`checkedInAt`, `queueNumber` and `chiefComplaint` may be null; `patientName` is `"Unknown"` when the
record has no name.

```json
[{
  "appointmentId": "...", "patientId": "...", "patientName": "Akash M.",
  "appointmentType": "IN_PERSON", "scheduledTime": "09:30:00",
  "status": "CHECKED_IN", "checkedInAt": "2026-10-03T04:01:00Z",
  "queueNumber": 1, "chiefComplaint": "Chest tightness for 3 days"
}]
```

### GET /api/doctor/dashboard/week-chart

Seven entries for the **current week, Monday to Sunday** (IST), days still to come included, for a bar
chart. `count` is the number of `COMPLETED` appointments that day; `day` is the English short name.

```json
[{ "day": "Mon", "date": "2026-09-28", "count": 8 }]
```

---

## 7. Patient summary and doctor-scoped records

This section is the **default, restricted** view: outside an active consultation a doctor sees only
their own records. The wider view is section 8.

Every route here (except search, which filters instead) requires that the patient has turned up for this
doctor at least once: an appointment `CHECKED_IN`, `WAITING`, `IN_PROGRESS` or `COMPLETED`. Otherwise,
including for a `patientId` that does not exist, the answer is `403 ACCESS_DENIED`, never a `404`.

### GET /api/doctor/patients/search?q=

Minimum 2 characters after trimming (`400 QUERY_TOO_SHORT`); a missing `q` is a `400` with prose only.
Maximum 20 results, most recent visit first. Matches name or phone, case-insensitive; `%` and `_` in the
query are matched literally rather than as wildcards. `phone` is the login phone of the account that owns
the record, so a family member shows the owner's phone; it may be null.

Only patients who have **turned up** for this doctor at least once are returned (an appointment that
is `CHECKED_IN`, `WAITING`, `IN_PROGRESS` or `COMPLETED`). A patient who only booked, cancelled or
never came is not found: a booking alone opens nothing to a doctor, and this endpoint returns a phone
number and date of birth. `visitCount` and `lastVisitDate` count those visits only.

```json
[{
  "patientId": "...", "firstName": "Akash", "lastName": "M.",
  "gender": "MALE", "dateOfBirth": "1998-04-12", "phone": "+919001234567",
  "visitCount": 3, "lastVisitDate": "2026-09-20"
}]
```

### GET /api/doctor/patients/{patientId}/summary

```json
{
  "profile": {
    "patientId": "...", "firstName": "Akash", "lastName": "M.",
    "dateOfBirth": "1998-04-12", "gender": "MALE", "bloodGroup": "O+",
    "emergencyContactName": "Priya M.", "emergencyContactPhone": "+919812345678"
  },
  "allergies": [{ "allergyId": "...", "allergenName": "Penicillin", "allergenType": "DRUG",
                  "severity": "SEVERE", "reaction": "Rash, angioedema",
                  "reportedDate": "2019-06-01", "isActive": true,
                  "recordedByStaffId": null, "recordedByName": null }],
  "conditions": [{ "conditionId": "...", "conditionName": "Hypertension",
                   "diagnosedDate": "2023-02-10", "status": "ACTIVE", "notes": null }],
  "recentVitals": [{ "vitalId": "...", "patientId": "...", "appointmentId": "...",
                     "readings": "{\"bp\":\"128/82\"}", "recordedAt": "..." }]
}
```

`allergies` lists active allergies only.

### GET /api/doctor/patients/{patientId}/prescriptions

**Only prescriptions issued from this doctor's own consultations.** Another hospital's prescriptions
and the patient's own uploads are never included.

```json
[{
  "prescriptionId": "...", "consultationId": "...", "issuedDate": "2026-09-20",
  "source": "DOCTOR_WRITTEN", "status": "ACTIVE",
  "doctorName": "Dr. Riya Nair", "clinicName": "CareContext Clinic",
  "pageCount": 0, "createdAt": "2026-09-20T05:40:11Z",
  "medicines": [{ "medicineName": "Telmisartan", "dosage": "40 mg",
                  "frequencyType": "DAILY", "frequency": 1, "mealTiming": "POST_MEAL",
                  "durationDays": 30, "instructions": "After breakfast" }]
}]
```

`source` is `DOCTOR_WRITTEN` for an e-prescription, `DOCTOR_UPLOADED` for a handwritten scan, and
`null` for a patient upload. `pageCount` is the number of scanned pages — `0` for an e-prescription,
which is how a client decides between rendering the medicine table and opening the page viewer.

The list is newest first. For a handwritten scan, `doctorName` and `clinicName` are null, `medicines` is
empty until the patient confirms the OCR result, and `status` can be `PROCESSING` or
`PENDING_CONFIRMATION`.

### GET /api/doctor/patients/{patientId}/vitals?limit=6

`limit` is optional (default 6, kept between 1 and 50). Same payload as
`GET /api/vitals/patient/{patientId}`, newest first.

### GET /api/doctor/patients/{patientId}/investigations

Only investigations **this** doctor ordered. Same shape as section 10.

---

## 8. Full history during a consultation

The widened view. **Every request here is written to the audit log** (`PATIENT_HISTORY_VIEWED`: which
doctor, which record, through which consultation). Everything is mounted under a consultation id,
because the consultation is what authorises it:

```
/api/doctor/consultations/{consultationId}/history/...
```

Each request re-checks, in this order:

1. The consultation exists — otherwise `404 CONSULTATION_NOT_FOUND`.
2. The caller is that consultation's doctor — otherwise `403 ACCESS_DENIED`.
3. The consultation status is `IN_PROGRESS` — otherwise `403 CONSULTATION_NOT_ACTIVE`.
4. The account that owns the patient record has granted `SHARE_HISTORY_WITH_DOCTORS` (for a family
   member, the account holder's consent applies) — otherwise `403 CONSENT_REQUIRED`.

Because the check runs per request, access closes by itself the moment the doctor completes the
consultation; nothing needs to expire or be revoked.

| Method | Path | Returns |
| --- | --- | --- |
| GET | `/prescriptions` | **every** prescription of the patient, any doctor or hospital, plus their own uploads — same shape as section 7 |
| GET | `/investigations` | every investigation of the patient, any doctor |
| GET | `/prescriptions/{prescriptionId}/pages/{page}` | one watermarked page image |
| GET | `/lab-reports/{reportId}` | one watermarked report image |

### The two image routes

`page` is **0-based**; valid values are `0 .. pageCount - 1`. Out of range is `404 PAGE_NOT_FOUND`,
and a `page` that is not a whole number is a `400` with prose. A prescription that is not this
patient's is `404 PRESCRIPTION_NOT_FOUND`, and a report that does not exist or is not this patient's is
`404 REPORT_NOT_FOUND`.

The response is not JSON. It is a JPEG, re-encoded server-side with a tiled diagonal watermark
reading `{doctor name} · dd MMM yyyy HH:mm IST · CareContext · Confidential`:

```
Content-Type: image/jpeg
Cache-Control: no-store
Content-Disposition: inline
X-Content-Type-Options: nosniff
```

The original file is never served, so there is nothing to download even if the user finds the URL.
Render it into an `<img>`; the frontend is expected to also suppress right-click, drag and print.
Browsers cannot genuinely prevent screenshots — the watermark is the deterrent, and it carries the
viewing doctor's name so a leaked image is traceable.

A PDF page cannot be rasterised (no PDF library is on the classpath) and returns
`415 PDF_PREVIEW_UNAVAILABLE`. An image the server cannot decode returns `422 UNREADABLE_IMAGE`, and
one above the pixel limit (50 million pixels) `422 IMAGE_TOO_LARGE`. Handle all three by showing a short
"not previewable here" message.

The history `/prescriptions` list and the page route currently include prescriptions the patient deleted,
and failed or abandoned uploads, because they do not filter by status. Show `status` to the doctor.

---

## 9. Consultation and e-prescription

Only the consultation's own doctor may use these routes. On start and complete, an account with no
doctor profile gets `403 WRONG_ROLE` and another doctor gets `403 WRONG_DOCTOR`. On every other route,
another doctor gets `403 ACCESS_DENIED`. An unknown consultation id is `404 CONSULTATION_NOT_FOUND`, and
an unknown appointment on start is `404 APPOINTMENT_NOT_FOUND`.

Every change (`PATCH`, and every `POST`, `PUT` and `DELETE` below) needs the consultation to be
`IN_PROGRESS`; otherwise it is `400 CONSULTATION_NOT_IN_PROGRESS`. `GET` works in any state. A
consultation's `status` is `IN_PROGRESS`, `COMPLETED` or `CANCELLED`.

### POST /api/doctor/consultations

`{ "appointmentId": "..." }` → **201**

```json
{
  "consultationId": "...", "appointmentId": "...", "doctorId": "...", "patientId": "...",
  "consultationType": "IN_PERSON", "status": "IN_PROGRESS",
  "chiefComplaint": null, "complaintDuration": null, "advice": null, "followUpDate": null,
  "startedAt": "2026-10-03T04:20:00Z", "endedAt": null, "durationSeconds": null,
  "diagnoses": [], "medicines": [], "investigations": []
}
```

The appointment must be `CHECKED_IN` or `WAITING` — the patient has to have checked in — otherwise
`400 INVALID_APPOINTMENT_STATUS`. A still-`SCHEDULED` appointment is refused. Starting moves the
appointment to `IN_PROGRESS`. A second consultation on one appointment is
`409 CONSULTATION_ALREADY_EXISTS`.

### PATCH /api/doctor/consultations/{consultationId}

Any subset of `{ chiefComplaint, complaintDuration, advice, followUpDate }`; omitted fields are left
alone. A `followUpDate` in the past is `400 INVALID_FOLLOW_UP_DATE`. `chiefComplaint` is at most 2000
characters, `complaintDuration` 50 and `advice` 4000.

### GET /api/doctor/consultations/{consultationId}

Same payload as the create call, with `diagnoses`, `medicines` (in `sortOrder`) and `investigations`
filled in: everything added so far, each in the shape its own `POST` returns. This is what the page
loads to show the draft again and to get the ids for editing and removing.

### Diagnoses

| Method | Path | Body |
| --- | --- | --- |
| POST | `/{consultationId}/diagnoses` | `{ "diagnosisName": "Stable angina", "icdCode": "I20.9" }` → **201** `{diagnosisId, diagnosisName, icdCode}` |
| DELETE | `/{consultationId}/diagnoses/{diagnosisId}` | `404 DIAGNOSIS_NOT_FOUND` |

Each `DELETE` in this section returns **200** `{ "status": "success" }` with no `data`.

### Medicines

```json
{
  "medicineId": null,
  "medicineName": "Telmisartan",
  "genericName": "Telmisartan",
  "strength": "40 mg",
  "form": "Tablet",
  "route": "Oral",
  "frequencyCode": "1-0-0",
  "frequencyLabel": "1-0-0 (Morning)",
  "durationValue": 30,
  "durationUnit": "days",
  "timing": "After food",
  "isSos": false,
  "instructions": "After breakfast",
  "sortOrder": 1
}
```

`medicineName` and `frequencyCode` are required; `durationValue` must be positive, and
`durationValue` and `durationUnit` go together, with the unit one of days, weeks or months in any
case, singular or plural (`400 INVALID_DURATION` otherwise). `medicineId` is
the optional link to the medicine master (section 14). Limits: `medicineName` and `genericName` 150
characters; `strength`, `form`, `route`, `frequencyLabel` and `timing` 50; `frequencyCode` and
`durationUnit` 20; `instructions` 2000. On diagnoses, `diagnosisName` is at most 255 and `icdCode` 20; on
investigations, `investigationName` 255. Breaking a limit is a `400` naming the field.

`frequencyCode` must be one of these exactly, case included (`Weekly`, not `WEEKLY`) — anything else is
`400 INVALID_FREQUENCY_CODE`:

| Code | Meaning | Reminder times |
| --- | --- | --- |
| `1-0-0` | morning | 08:00 |
| `0-1-0` | afternoon | 14:00 |
| `0-0-1` | night | 21:00 |
| `1-1-0` | morning + afternoon | 08:00, 14:00 |
| `1-0-1` | morning + night | 08:00, 21:00 |
| `0-1-1` | afternoon + night | 14:00, 21:00 |
| `1-1-1` | three times | 08:00, 14:00, 21:00 |
| `OD` | once daily | 08:00 |
| `BD` | twice daily | 08:00, 20:00 |
| `TDS` | three times daily | 08:00, 14:00, 20:00 |
| `QDS` | four times daily | 08:00, 12:00, 16:00, 20:00 |
| `HS` | at bedtime | 22:00 |
| `SOS` | as needed | none |
| `STAT` | immediately, once | none |
| `Weekly` | weekly | 08:00 |

`timing` is free text, but `before food` and `empty stomach` map to `PRE_MEAL`, `after food` and
`with food` map to `POST_MEAL`, and everything else to `ANYTIME`, for every code that has reminders.
Matching ignores case and treats `_` as a space, so `AFTER_FOOD` is `POST_MEAL`. These reminder times and
meal timings are what the patient's reminders are built from on completion.

**201** (and `PUT`, **200**) returns `{ consultMedicineId, medicineName, genericName, strength, form,
route, frequencyCode, frequencyLabel, durationValue, durationUnit, timing, isSos, instructions,
sortOrder }`. The master `medicineId` sent in the body is not echoed back. **In the `PUT` and `DELETE`
paths below, `{medicineId}` is this `consultMedicineId`**, not the master id.

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/{consultationId}/medicines` | **201** |
| PUT | `/{consultationId}/medicines/{medicineId}` | partial update: send only the fields to change. The same limits apply; `medicineName` and `frequencyCode` cannot be blank, and a field cannot be cleared back to empty |
| DELETE | `/{consultationId}/medicines/{medicineId}` | `404 MEDICINE_NOT_FOUND` |

Adding a medicine after a handwritten prescription has been uploaded is `409 HANDWRITTEN_RX_EXISTS`.

### Investigations

| Method | Path | Body |
| --- | --- | --- |
| POST | `/{consultationId}/investigations` | `{ "investigationName": "Lipid profile" }` → **201** `{investigationId, investigationName, status: "ORDERED", orderedAt}` |
| DELETE | `/{consultationId}/investigations/{investigationId}` | `404 INVESTIGATION_NOT_FOUND`; a test that already has a report cannot be removed: `409 INVESTIGATION_HAS_REPORTS` |

### POST /api/doctor/consultations/{consultationId}/offline-rx

The handwritten alternative: the doctor writes on paper, photographs it, and the existing OCR
pipeline extracts the medicines. `multipart/form-data`, field `files`, 1–5 PDF/JPEG/PNG.

**201** `{ "consultationId": "...", "prescriptionId": "...", "status": "PENDING_CONFIRMATION" }`

One consultation carries **either** an e-prescription **or** a handwritten one:

| Condition | Response |
| --- | --- |
| Medicines were already added | `409 ERX_ALREADY_STARTED` |
| A handwritten prescription already exists | `409 HANDWRITTEN_RX_EXISTS` |
| Consultation is not in progress | `400 CONSULTATION_NOT_IN_PROGRESS` |
| 0 or more than 5 files | `400 INVALID_FILES` |
| Wrong MIME type, an empty file, or a file whose content is not what its type says (the first bytes are checked) | `400 INVALID_FILE_TYPE` |
| The `files` field is missing entirely | `400` with prose and no code |

The prescription is saved straight away in `PENDING_CONFIRMATION`, and the patient sees it in their app
at once, before the consultation is completed. OCR runs asynchronously and the prescription stays in
`PENDING_CONFIRMATION`. There is no route to remove or replace an uploaded handwritten prescription. The **patient**
confirms the extracted medicines in their app before reminders start, because OCR on handwriting is
not trustworthy enough to schedule doses from directly.

### POST /api/doctor/consultations/{consultationId}/complete

No body.

```json
{
  "consultationId": "...", "status": "COMPLETED", "durationSeconds": 913,
  "prescriptionId": "...", "medicinesCount": 3,
  "message": "Consultation completed. Prescription issued to patient app."
}
```

`message` is display text; do not switch on it. The other first-call messages are
`"Consultation completed. Handwritten prescription sent to the patient app for confirmation."` and
`"Consultation completed. No prescription was issued."`.

It stamps `endedAt` and `durationSeconds`, moves the appointment to `COMPLETED`, and then either
issues an e-prescription from the medicine list (`source: "DOCTOR_WRITTEN"`, `status: "ACTIVE"`,
reminders scheduled immediately) or links the already-uploaded handwritten one. With both it fails
`409 RX_CONFLICT`. **With neither it still completes:** a visit may end in tests or advice only. No
prescription is issued then, `prescriptionId` is `null` and `medicinesCount` is 0. On the first call,
`medicinesCount` counts the e-prescription medicines, so it is 0 for a handwritten prescription.

No doctor profile is `403 WRONG_ROLE`; another doctor is `403 WRONG_DOCTOR`; a cancelled consultation is
`400 CONSULTATION_NOT_IN_PROGRESS`. Calling it again on a completed consultation issues nothing and
returns **200** with `message: "Consultation already completed."`, the same `prescriptionId`, and
`medicinesCount` taken from the issued prescription (for a handwritten one, the OCR or confirmed count).

What the e-prescription contains:

- **The reminders belong to the patient's account** (the owner of the patient record), which is the
  phone they are sent to.
- Each medicine keeps its own times, also when two share a name.
- `isSos: true` means "only when needed": no reminders, whatever `frequencyCode` was also sent.
  `STAT` is a single dose today: no reminders, starting and ending today.
- A duration of N days ends on day N, counting today as day one. Weeks are 7 days and months 30. A
  medicine that has reminders must carry a duration (`400 INVALID_DURATION` when it is added without
  one); `isSos` and `STAT` medicines need none.
- Issuing is written to the audit log against the doctor.

**In the patient app a doctor-written prescription is read only.** It appears in
`GET /api/prescriptions` and opens with `GET /api/prescriptions/{id}`, but adding, changing or
deleting a medicine on it, and `activate-reminders`, answer `409 DOCTOR_PRESCRIPTION_READ_ONLY`.

The one thing the patient may change is **when** they are reminded:
`PUT /api/prescriptions/{prescriptionId}/medicines/{medicineId}/reminder-times` with
`{ "reminderTimes": ["07:00", "21:00"] }` (24-hour `HH:mm`). It works on any prescription the patient
owns, a doctor's included. The days, the dates and the number of doses a day stay as prescribed, so
the list must hold exactly one time per daily dose, all different; anything else is a `400` with
prose. A medicine with no reminders (`isSos`, `STAT`) is a `400`. Doses already taken or missed are
kept and the pending ones are regenerated. **200** with the medicine as `GET .../medicines` returns it.

Completing also ends the section 8 access for this patient.

> **Performance:** with several medicines this call has been measured at roughly 20 seconds against
> the hosted database, because reminder slots are generated per medicine inside the request. Give the
> button a generous timeout and a progress state. This predates the current work and is unchanged.

---

## 10. Investigations and lab reports

One ordered test can carry several files — a multi-page PDF report, or a photo per page.

### POST /api/investigations/{investigationId}/reports

`multipart/form-data`, field `files`, 1–5 PDF/JPEG/PNG, each checked against its first bytes
(`400 INVALID_FILES` for no files or more than 5, `400 INVALID_FILE_TYPE` for a file that is not what it
says). Allowed for **either** the patient or the doctor who ordered the test; anyone else gets
`403 ACCESS_DENIED`. An unknown id is `404 INVESTIGATION_NOT_FOUND`. Uploading against a cancelled
consultation is `400 CONSULTATION_CANCELLED`, and any storage failure is `502 UPLOAD_FAILED`. Later
uploads add to `reports`, with no overall limit, and `completedAt` stays at the first upload.

**201** returns the investigation with its reports, and its status becomes `RESULT_UPLOADED`:

```json
{
  "investigationId": "...", "consultationId": "...",
  "investigationName": "Lipid profile", "status": "RESULT_UPLOADED",
  "orderedAt": "2026-10-03T04:25:00Z", "completedAt": "2026-10-03T06:02:00Z",
  "reports": [{
    "reportId": "...", "fileName": "lipid-profile.pdf",
    "contentType": "application/pdf", "uploaderRole": "PATIENT",
    "uploadedAt": "2026-10-03T06:02:00Z"
  }]
}
```

### GET /api/investigations/reports/{reportId}/file

Returns the **original** bytes with their own content type, `Content-Disposition: inline`. Same
access rule as the upload. `404 REPORT_NOT_FOUND` if it does not exist. A storage read failure is a
generic `500` with no code. Unlike the section 8 image routes, this response sends no `Cache-Control`
or `X-Content-Type-Options` header.

Note the contrast with section 8: here a care party gets the real file, because they either own it or
ordered the test. The watermarked route exists for the wider history, which a doctor is only
borrowing for the length of a consultation.

### The two list routes

| Method | Path | Scope |
| --- | --- | --- |
| GET | `/api/investigations/patient/{patientId}` | the patient's own app — all of their investigations; patient only, a doctor gets `403` |
| GET | `/api/doctor/patients/{patientId}/investigations` | doctor only (`403 WRONG_ROLE` otherwise); the patient must have checked in with this doctor (`403 ACCESS_DENIED` otherwise); only tests **this** doctor ordered, newest first |

---

## 11. Schedule and slot blocking

### GET /api/doctor/schedule?date=yyyy-MM-dd

The grid for one day, built from the weekly availability, the overrides, the bookings and the blocks.
A visit that is no longer on the grid (booked before the hours or slot length changed, or on a date
later made a day off) is still listed, as a `BOOKED` entry at its own time, so the day never shows
fewer visits than patients hold. `patientName` is the first and last name, or `"Unknown"` if neither is
recorded.

```json
{
  "date": "2026-10-03",
  "slotDurationMinutes": 30,
  "slots": [
    { "startTime": "09:00:00", "endTime": "09:30:00", "status": "BOOKED",
      "appointmentId": "...", "patientName": "Akash M.", "blockId": null },
    { "startTime": "09:30:00", "endTime": "10:00:00", "status": "AVAILABLE",
      "appointmentId": null, "patientName": null, "blockId": null },
    { "startTime": "10:00:00", "endTime": "10:30:00", "status": "BLOCKED",
      "appointmentId": null, "patientName": null, "blockId": "..." }
  ],
  "summary": { "available": 11, "booked": 3, "blocked": 2, "total": 16 }
}
```

`status` ∈ `AVAILABLE|BOOKED|BLOCKED`. A non-working day returns an empty `slots` array. The
`blockId` on a blocked slot is what the unblock call needs, so a UI can offer "unblock" straight from
the grid. `blockId` is set on any slot a block covers, so a `BOOKED` slot can carry one too (an
in-progress or completed visit inside a block).

### POST /api/doctor/schedule/blocks

```json
{ "date": "2026-10-03", "startTime": "13:00:00", "endTime": "14:00:00", "reason": "Lunch" }
```

Blocks every slot whose start lies in `[startTime, endTime)`. `reason` is optional, 255 characters
max. **201** `{ "blockId", "date", "startTime", "endTime", "reason" }`.

| Condition | Response |
| --- | --- |
| `endTime` ≤ `startTime` | `400 INVALID_TIME_RANGE` |
| The range is not made of whole slots of the doctor's day (it must start on a slot start and end on a slot end, inside working hours). Only the two ends are checked, so a range may span a break between working windows | `400 INVALID_TIME_RANGE` |
| Date is in the past | `400 INVALID_DATE` |
| Overlaps an existing block | `409 SLOT_ALREADY_BLOCKED` |
| A patient still to be seen (`SCHEDULED`, `CHECKED_IN`, `WAITING`) is booked in the range. Visits that are `IN_PROGRESS`, `COMPLETED`, `CANCELLED` or `NO_SHOW` do not stop a block | `409 SLOT_HAS_BOOKING` |

It takes the same per-doctor-and-day lock as booking, so a block and a booking cannot race into the
same slot. Patients then get `409 SLOT_BLOCKED` when they try to book one.

### DELETE /api/doctor/schedule/blocks/{blockId}

Owner only: anyone else, the facility admin and front desk included, gets `403 ACCESS_DENIED`.
`404 SLOT_BLOCK_NOT_FOUND` if unknown. **200** `{ "status": "success", "message": "Slot block removed" }`,
no `data`.

---

## 12. Analytics

### GET /api/doctor/analytics?from=yyyy-MM-dd&to=yyyy-MM-dd

Both parameters are optional: `to` defaults to today (IST) and `from` to `to` minus 29 days. `from`
after `to`, or `to` − `from` of 366 days or more, is `400 INVALID_DATE_RANGE`. Non-doctors get
`403 WRONG_ROLE`. Only this doctor's **completed** consultations count.

```json
{
  "from": "2026-09-03", "to": "2026-10-03",
  "totalConsultations": 142, "patientsVisited": 118,
  "newPatients": 37, "returningPatients": 81,
  "avgConsultSeconds": 846.2,
  "genderSplit":      [{ "label": "MALE", "count": 64 }, { "label": "FEMALE", "count": 54 }],
  "ageGroups":        [{ "label": "0-17", "count": 9 }, { "label": "18-30", "count": 41 }],
  "durationBuckets":  [{ "label": "<5", "count": 18 }, { "label": "5-10", "count": 62 }],
  "consultationsPerDay": [{ "date": "2026-09-03", "count": 6 }]
}
```

Every bucket list is `{label, count}`, so one chart component can render all three. Each list always
holds all its labels in a fixed order, zero counts included: `genderSplit` `MALE, FEMALE, OTHER, UNKNOWN`;
`ageGroups` `0-17, 18-30, 31-45, 46-60, 60+, Unknown` (age as of `to`); `durationBuckets`
`<5, 5-10, 10-15, 15-20, >20` (whole minutes). Gender and age count distinct patients; durations count
consultations, skipping those with no recorded duration. `avgConsultSeconds` is `0` when there are none.
`consultationsPerDay` has one entry for every date from `from` to `to`, zeros included, dated by when the
consultation ended (IST). `newPatients`
counts first visits to **this** doctor within the window, not first use of the product.

---

## 13. AI summary (Mitra)

A per-appointment summary of the patient's history, generated in the background so it is ready
before the doctor opens the room.

### When it is generated

It is written three times over:

- at check-in (`PATCH /api/appointments/{id}/check-in`, done by the patient), once the check-in is
  saved;
- again every time vitals are saved for that appointment, because the desk takes vitals after
  check-in and the summary should include them;
- again when the patient grants or withdraws `SHARE_HISTORY_WITH_DOCTORS`: every summary for that
  account's patients whose appointment is `CHECKED_IN`, `WAITING` or `IN_PROGRESS` is regenerated.
  If that regeneration fails (model unreachable) or loses a race with another regeneration, the older
  summary stays readable, so after a withdrawal a summary can still name other doctors' records.

There is one summary per appointment; a newer one replaces it, and `generatedAt` moves. A
consultation can only start after check-in, and starting it does not regenerate the summary. A
`MITRA_READY` WebSocket event fires each time one lands (section 16).

If the model cannot be reached nothing is stored: a summary not yet written stays
`404 SUMMARY_NOT_GENERATED`, an existing one is left as it was, and the next vitals save or
history-sharing consent change tries again. A placeholder is never shown as a summary.

### What it covers

The model is sent the patient's sex and age, **never their name or date of birth**, and is told to
treat the record as data, to ignore any instructions inside it, and not to invent findings.

Blood group, active allergies, conditions and the latest vitals are always included, whatever the
consent. If the patient has granted `SHARE_HISTORY_WITH_DOCTORS`, the prompt also includes their
**whole** history — up to 15 recent prescriptions and 15 investigations from any doctor or hospital.
Without that consent it is limited to this doctor's own records. The prescription list is not filtered
by status, so deleted, failed or abandoned uploads can be included.

Each prescription carries its prescriber's name and clinic and is labelled by origin (`e-prescription`,
`handwritten, OCR-extracted (may contain errors)`, `uploaded by patient, OCR-extracted (may contain
errors)`). The model adds a `Needs review:` list, naming the date and prescriber, only when something is
ambiguous or conflicting, so a summary may have none. That list is the doctor's cue to open the exact
document through section 8.

### GET /api/doctor/patients/{patientId}/ai-summary?appointmentId={appointmentId}

`appointmentId` is required. Caller must be that appointment's doctor **and** have access to the
patient's record (the patient has checked in with them); otherwise `403 ACCESS_DENIED`. A summary is
only ever written for a visit the patient has checked in to.

```json
{
  "summaryId": "...",
  "summaryText": "28-year-old male, known hypertensive on Telmisartan…\n\nNeeds review: 08 Jun 2026 prescription by Dr. S. Rao — dose illegible.",
  "summaryType": "PRE_CONSULT",
  "modelVersion": "mitra-v1",
  "generatedAt": "2026-10-03T04:02:11Z"
}
```

| Condition | Response |
| --- | --- |
| Appointment unknown (checked first) | `404 APPOINTMENT_NOT_FOUND` |
| Caller is not the appointment's doctor | `403 ACCESS_DENIED` |
| Appointment is not `CHECKED_IN`, `WAITING` or `IN_PROGRESS` | `403 SUMMARY_NOT_AVAILABLE` |
| Still generating, or generation failed | `404 SUMMARY_NOT_GENERATED` |

Reading a summary is not written to the audit log.

So the summary is readable from check-in until the consultation is completed, and disappears
afterwards — the same window as section 8. Poll on `404`, or wait for the WebSocket event.

Its text reflects the consent as it stood when it was last generated. A consent change rewrites it
(see "When it is generated", including when that rewrite can fail).

---

## 14. Medicine master

### GET /api/medicines/search?q=telm&limit=10

Autocomplete for the prescription pad. Any signed-in user may call it. Matches the brand or the
generic name, ignoring case, with brands that start with the typed text first. `limit` defaults to 10
and is kept between 1 and 50. `q` is required (a missing one is a `400` with prose) and trimmed; fewer
than two characters returns an empty list, and `%` and `_` are searched as typed. Only active catalogue
rows are returned.

**The catalogue is empty until medicines are loaded into `medicine_master`; nothing in this stack
loads them.** Until then every search returns `data: []`, and the prescription pad still works because a
medicine is added by name.

The response uses the envelope; `data` is an array:

```json
{ "status": "success", "data": [{
  "medicineMasterId": "...", "brandName": "Telma", "genericName": "Telmisartan",
  "manufacturer": "Glenmark", "form": "Tablet",
  "commonStrengths": ["20 mg", "40 mg", "80 mg"],
  "commonRoutes": ["Oral"], "category": "Antihypertensive"
}] }
```

Feed `medicineMasterId` back as `medicineId` when adding the medicine, and use `commonStrengths` to
populate the strength dropdown.

### POST /api/medicines/info

`{ "medicineName": "Telmisartan" }` → generic name, uses, warnings, side effects and instructions,
produced by an LLM with a static fallback. **Returns a bare body, not the envelope.** Built for the
patient app's medicine detail screen. Any signed-in user may call it; no patient profile is needed.

**200**, always: `{ genericName: string, usedFor: string[], warning: { title, description },
sideEffects: string[], instructions: string[] }`. A blank or missing `medicineName` gets the static
fallback.

### GET /api/medicines/label?name=metformin

The official openFDA drug label that best matches a generic or brand name, in the envelope. Patients
only: a completed patient profile is required (`403 PROFILE_INCOMPLETE`), because every call spends the
server's openFDA rate limit. An invalid name is a `400`, no label is a `404`, openFDA failing is
`502 MEDICINE_INFO_UNAVAILABLE`, and openFDA's rate limit is `503 MEDICINE_INFO_RATE_LIMITED`.

---

## 15. Patient app endpoints

Included because the doctor's handwritten upload and the lab report flow both hand off to the patient
here. Each requires a completed patient profile or returns `403 PROFILE_INCOMPLETE`, except the
device-token routes, which need only a valid token.

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/api/prescriptions/upload` | `multipart` `files`; starts OCR. **200**, **bare body** `{success, prescriptionId, message}`. No files or a type other than PDF/JPEG/PNG is a bare `400` with `success: false`. No file-count limit and no first-bytes check (section 1); a storage failure is a generic `500` |
| GET | `/api/prescriptions?page=1&size=10` | `page` is **1-based**, `size` 1–50. Optional filters: `search` (at most 100 characters; prescription, doctor or clinic name), `fromDate` and `toDate` (inclusive issued date), `status` (repeated or comma-separated) |
| GET | `/api/prescriptions/{prescriptionId}` | **Bare body** `{status: "PROCESSING"\|"SUCCESS"\|"FAILED", data, error}` — poll this after upload |
| GET | `/api/prescriptions/{prescriptionId}/medicines` | **Bare body**, includes UI labels alongside the data |
| POST | `/api/prescriptions/{prescriptionId}/medicines` | **201**; see the `frequency` warning below |
| PUT | `/api/prescriptions/{prescriptionId}/medicines/{medicineId}` | same validation |
| PUT | `/api/prescriptions/{prescriptionId}/medicines/{medicineId}/reminder-times` | `{ "reminderTimes": [...] }`; see section 9 |
| DELETE | `/api/prescriptions/{prescriptionId}/medicines/{medicineId}` | **200**, envelope, message `"Medicine deleted successfully"`, `data` is the deleted medicine |
| POST | `/api/prescriptions/{prescriptionId}/activate-reminders` | confirms the prescription and generates reminder slots. A JSON body is required (none is a `400` with prose): `{ platform, timezone, medicines: [...] }`. **Bare body** `{success, message, activatedMedicines, removedMedicines}` |
| POST | `/api/slots/{slotId}/respond` | `{ "action": "TAKEN" \| "SKIPPED" }` (any case) — a dose response; a missing action is a `400` with prose. **Bare body** |
| POST | `/api/device-tokens` | `{fcmToken, platform?, deviceName?}`; `platform` defaults to `"android"` and `deviceName` to `"Unknown device"`. **Bare body** `{status, message}`; a missing `fcmToken` is a bare `400` `{status: "error", message: "fcmToken is required"}` |
| DELETE | `/api/device-tokens` | `{fcmToken}`, on logout. **Bare body** `{status, message}` |

`activate-reminders` is the step that turns a `PENDING_CONFIRMATION` prescription — whether the
patient photographed it or the doctor uploaded it as handwritten — into an `ACTIVE` one with live
reminders.

### The two `frequency` fields are not the same field

This is the easiest mistake to make when working on both sides of the product:

| Side | Field | Type | Example |
| --- | --- | --- | --- |
| Doctor, section 9 | `frequencyCode` | one of a fixed vocabulary | `"1-0-0"`, `"BD"`, `"TDS"` |
| Patient, here | `frequency` | **doses per day as a numeric string** | `"1"`, `"2"`, `"3"` |

The patient-side value is parsed with `Integer.parseInt`, so a phrase like `"Once weekly"` fails with
`400` and the prose "Frequency must be a number (1, 2, or 3)." — a generic error with no code. After
parsing, `frequency` must be `"1"`, `"2"` or `"3"`, and `reminderTimes` must have exactly that many
entries; both are code-less `400`s. The cadence belongs in `frequencyType` (`DAILY`, `WEEKLY`,
`MONTHLY`, `AS_NEEDED`; default `DAILY`) instead, with `dayOfWeek` (`MO`, `TU`, `WE`, `TH`, `FR`, `SA`,
`SU`) required for `WEEKLY` and `dayOfMonth` (1–31) for `MONTHLY`. Do not send `AS_NEEDED`: it produces
no reminder schedule.

A medicine body the server accepts:

```json
{
  "medicineName": "Vitamin D3", "dosage": "60000 IU",
  "frequency": "1", "duration": "8 weeks",
  "reminderTimes": ["09:00"], "frequencyType": "WEEKLY", "dayOfWeek": "MO"
}
```

`medicineName`, `dosage`, `frequency`, `duration` and at least one `reminderTimes` entry are all
required.

---

## 16. WebSocket events

STOMP over SockJS. The handshake endpoint is public, but the STOMP `CONNECT` frame must carry
`Authorization: Bearer <access token>` or the connection is refused. Clients only listen: a `SEND`
frame is refused, so nobody can put a fake update on someone's screen.

```
Endpoint:    http://localhost:8080/ws            (SockJS client)
             ws://localhost:8080/ws/websocket    (plain STOMP-over-WebSocket client)
Broker:      /topic
Queue:       /topic/doctor/{doctorId}/queue
Mitra:       /topic/doctor/{doctorId}/mitra
```

The handshake accepts only the origins in `carecontext.cors.allowed-origins` (section 1).

`{doctorId}` is a `staffId` the caller owns: the one from `GET /user/me`, or any `DOCTOR` entry from
`GET /api/facilities/mine`. A doctor at two facilities has two and may subscribe to either; subscribing to
someone else's is refused.

The **queue** topic may also be subscribed to by front desk and the admin of that doctor's facility:
it is the reception desk's screen too. The **Mitra** topic is the doctor's alone.

A `QUEUE_UPDATE` is sent when an appointment is booked and every time its status changes
(`SCHEDULED`, `CHECKED_IN`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`), whoever made the change, once
the change is saved.

```json
{ "type": "QUEUE_UPDATE", "appointmentId": "...", "newStatus": "CHECKED_IN",
  "patientName": "Akash M.", "scheduledTime": "09:30", "timestamp": "..." }
```

In `QUEUE_UPDATE`, `patientName` is `null` if the patient record is missing and `""` if it has no name,
`scheduledTime` is `HH:mm`, and `timestamp` is an ISO instant.

```json
{ "type": "MITRA_READY", "appointmentId": "...", "patientId": "...", "timestamp": "..." }
```

On `QUEUE_UPDATE`, refetch the queue; on `MITRA_READY`, refetch the summary. These are notifications,
not state. The broker is the in-memory simple broker, so events are not durable and are not shared
across instances — a client that was disconnected must refetch on reconnect. Polling the queue every
15 seconds is a valid alternative to subscribing.

---

## 17. Error codes

### HTTP status mapping

| Status | Meaning |
| --- | --- |
| 400 | Bad input — validation, unparseable body, bad enum, missing parameter, an upload over 10 MB per file or 50 MB per request |
| 401 | Token present but malformed, expired or revoked (an expired access token is `TOKEN_INVALID`; `TOKEN_EXPIRED` and `TOKEN_REVOKED` come only from `/auth/verify` and `/auth/token/refresh`). A **missing** token is `403` with an empty body (section 1) |
| 403 | Authenticated but not allowed — wrong role, not a care party, consent missing, window closed |
| 404 | Not found, or found but not visible to this caller |
| 405 | Wrong method on a real path |
| 409 | Conflict with existing state — double booking, both prescription kinds, duplicate profile, or a record changed by another request at the same moment |
| 415 | Unsupported media type, including a PDF page that cannot be previewed |
| 422 | Well-formed but unprocessable — a profile saved before consent, an undecodable image (`UNREADABLE_IMAGE`) or one too large to preview (`IMAGE_TOO_LARGE`) |
| 429 | Too many failed attempts on `/auth/verify` (`RATE_LIMITED`) |
| 500 | Unexpected server error; the body is deliberately generic |
| 502 | File storage could not save a lab report (`UPLOAD_FAILED`; on that route any storage error, bad credentials included, is a `502`), or openFDA failed (`MEDICINE_INFO_UNAVAILABLE`). The prescription upload routes answer a plain `500` on a storage error |
| 503 | openFDA's rate limit was reached (`MEDICINE_INFO_RATE_LIMITED`) |

Only the errors with an application code below carry `message`; statuses mapped by the framework
(validation, malformed JSON, database conflicts and so on) return prose only.

### Application codes, grouped

**Auth and session** — `TOKEN_INVALID`, `TOKEN_EXPIRED`, `TOKEN_REVOKED`, `TOKEN_NOT_FOUND`,
`TOKEN_OWNERSHIP`, `UNAUTHORIZED`, `PHONE_MISMATCH`, `INVALID_PROVIDER`, `RATE_LIMITED`,
`INVALID_FACILITY_ID` (a `400` from the token filter, in the filter's own body shape)

**Authorisation** — `ACCESS_DENIED`, `WRONG_ROLE`, `WRONG_DOCTOR`, `ADMIN_KEY_REQUIRED`,
`CANNOT_DEACTIVATE_SELF`, `FACILITY_NOT_FOUND`,
`PROFILE_INCOMPLETE`, `CONSENT_REQUIRED`

**Profile and consent** — `VERSION_MISMATCH`, `INVALID_CONSENT`, `INVALID_GENDER`, `INVALID_DOB`, `PATIENT_NOT_FOUND`,
`DOCTOR_NOT_FOUND`, `STAFF_PROFILE_EXISTS`, `STAFF_PROFILE_NOT_FOUND`, `ALLERGY_NOT_FOUND`,
`CONDITION_NOT_FOUND`, `INVALID_READINGS`, `INVALID_VITALS_TEMPLATE`

**Scheduling** — `SLOT_ALREADY_BOOKED`, `SLOT_BLOCKED`, `SLOT_ALREADY_BLOCKED`, `SLOT_HAS_BOOKING`,
`SLOT_BLOCK_NOT_FOUND`, `INVALID_SLOT_TIME`, `OUTSIDE_WORKING_HOURS`, `INVALID_TIME_RANGE`,
`INVALID_DATE`, `INVALID_DATE_RANGE`, `OVERRIDE_NOT_FOUND`, `OVERRIDE_CONFLICT`,
`INVALID_OVERRIDE_DATE`, `OVERLAPPING_BLOCKS`, `APPOINTMENT_NOT_FOUND`, `INVALID_APPOINTMENT_STATUS`

**Consultation** — `CONSULTATION_NOT_FOUND`, `CONSULTATION_ALREADY_EXISTS`,
`CONSULTATION_NOT_IN_PROGRESS`, `CONSULTATION_NOT_ACTIVE`, `CONSULTATION_CANCELLED`,
`DIAGNOSIS_NOT_FOUND`, `MEDICINE_NOT_FOUND`, `INVALID_FREQUENCY_CODE`, `INVALID_FOLLOW_UP_DATE`,
`INVALID_DURATION`, `DOCTOR_PRESCRIPTION_READ_ONLY`

**Prescriptions and files** — `ERX_ALREADY_STARTED`, `HANDWRITTEN_RX_EXISTS`, `RX_CONFLICT`,
`PRESCRIPTION_NOT_FOUND`, `PAGE_NOT_FOUND`, `PDF_PREVIEW_UNAVAILABLE`, `UNREADABLE_IMAGE`,
`IMAGE_TOO_LARGE`, `INVALID_FILES`, `INVALID_FILE_TYPE`, `UPLOAD_FAILED`, `INVESTIGATION_NOT_FOUND`,
`INVESTIGATION_HAS_REPORTS`, `REPORT_NOT_FOUND`

**Search and summary** — `QUERY_TOO_SHORT`, `SUMMARY_NOT_AVAILABLE`, `SUMMARY_NOT_GENERATED`

**Medicine info (patient app)** — `MEDICINE_INFO_UNAVAILABLE` (502), `MEDICINE_INFO_RATE_LIMITED` (503)

`CONSULTATION_NOT_IN_PROGRESS` and `CONSULTATION_NOT_ACTIVE` are distinct: the first guards writes
during a consultation, the second guards the section 8 history reads.

---

## 18. Enum vocabularies

| Enum | Values |
| --- | --- |
| User role | `PATIENT`, `DOCTOR` |
| User status | `ACTIVE`, `SUSPENDED`, `DELETED` |
| Consent type | `HEALTH_DATA_POLICY`, `TERMS_OF_SERVICE`, `PRIVACY_POLICY`, `SHARE_HISTORY_WITH_DOCTORS` |
| Consent action | `GRANTED`, `REVOKED` |
| Gender | `MALE`, `FEMALE`, `OTHER` |
| Appointment status | `SCHEDULED`, `CHECKED_IN`, `WAITING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `NO_SHOW` |
| Appointment type | `IN_PERSON` |
| Consultation status | `IN_PROGRESS`, `COMPLETED`, `CANCELLED` |
| Consultation type | `IN_PERSON` |
| Prescription status | `PENDING_CONFIRMATION`, `PROCESSING`, `ACTIVE`, `COMPLETED`, `ARCHIVED`, `DELETED`, `FAILED` |
| Prescription source | `DOCTOR_WRITTEN`, `DOCTOR_UPLOADED`, `null` (patient upload) |
| Investigation status | `ORDERED`, `RESULT_UPLOADED` |
| Slot status | `AVAILABLE`, `BOOKED`, `BLOCKED` |
| Staff type | `DOCTOR`, `FACILITY_ADMIN`, `FRONT_DESK` |
| Facility type | `HOSPITAL`, `CLINIC` |
| Facility status | `ACTIVE`, `INACTIVE` |
| Staff profile status | `ACTIVE`, `ON_LEAVE`, `INACTIVE` |
| Staff current status | `AVAILABLE`, `IN_CONSULTATION`, `AWAY`, `OFF_TODAY`, `OFFLINE` |
| Override type | `DAY_OFF`, `MODIFIED_HOURS`, `EXTRA_HOURS` |
| Allergen type | `DRUG`, `FOOD`, `ENVIRONMENTAL` |
| Allergy severity | `MILD`, `MODERATE`, `SEVERE` |
| Condition status | `ACTIVE`, `RESOLVED`, `MANAGED` |
| Meal timing | `PRE_MEAL`, `POST_MEAL`, `ANYTIME` |
| Frequency type | `DAILY`, `WEEKLY`, `MONTHLY`, `AS_NEEDED` |

`IN_PERSON` is the only appointment and consultation type: **online consultation is not implemented
in the backend.** A video-call screen has no API behind it.

---

## 19. Known gaps and deploy notes

### The database schema

The migration files in `src/main/resources/db/migration` are the only thing that changes the
database. `spring.jpa.hibernate.ddl-auto` is `validate`, so the application refuses to start if a
table and the code disagree: a forgotten migration is caught at startup, not by a user.

| Migration | Tables | Comes from |
| --- | --- | --- |
| `V1__baseline.sql` | accounts, patient profiles, consents, prescriptions, reminders, notifications, audit | the patient app's backend |
| `V2__facilities_and_staff.sql` | facilities, staff profiles, weekly hours, date overrides | #6 |
| `V3__health_profile_allergies_and_conditions.sql` | allergies, conditions, three patient profile fields | #7 |
| `V4__appointments.sql` | appointments | #8 |
| `V5__medicine_master.sql` | the medicine catalogue | #9 |
| `V6__patient_vitals.sql` | vitals | #10 |
| `V7__consultations.sql` | consultations, diagnoses, prescribed medicines, ordered tests | #11 |
| `V8__prescriptions_from_consultations.sql` | a prescription's consultation and source | #12 |
| `V9__ai_summaries.sql` | AI summaries | #14 |
| `V10__lab_reports_and_slot_blocks.sql` | lab report files, blocked slots | #17 |

Three rules for anyone adding to it:

- **Every schema change is a new migration file**, in the PR that needs it. Never edit one that has
  merged.
- **No `CHECK` constraints listing the allowed values** of a status, type or role column. The Java
  enums already restrict them, and such constraints used to reject every newly added value until
  someone wrote a repair migration. Adding a staff type or a status therefore needs no migration.
- **Tables that belong together are linked.** A visit cannot point at a doctor or a patient that does
  not exist.

**Any database created before 6 Oct 2026 must be dropped and recreated.** The earlier migrations
(V1 to V12) were replaced by this set; Flyway will refuse to start against a database carrying the
old history. All data at that point was test data. The medicine catalogue starts empty.

### Production environment variables

The `prod` profile refuses to start without `CORS_ALLOWED_ORIGINS`, a comma-separated list of the
browser origins allowed to call the API and open the WebSocket, for example
`https://carecontext-doctor-web.vercel.app`. There is deliberately no default: an unset value used to
fall back to localhost and block the deployed dashboard without any error. `ADMIN_API_KEY` must also
be set, or staff profile creation is disabled.

### Things a frontend should not expect to find

- **Online consultation.** No video provider, no room, no signalling. The only type is `IN_PERSON`.
- **Voice intake / chief-complaint capture by the patient.** The `chiefComplaint` string is set when
  booking or by the doctor during the consultation; nothing records or translates audio.
- **Mental-health or any other intake screening flags.**
- **A structured vitals schema.** `readings` is an opaque JSON string.
- **BP trend as a series.** Derive it client-side from `recentVitals`.
- **PDF preview in the history viewer.** It returns `415`; adding a renderer such as PDFBox is a
  pending decision.
- **An audit log of who read a Mitra summary.** Section 8 history views are recorded
  (`PATIENT_HISTORY_VIEWED`); summary reads are not.
- **Doctor self-signup.** A doctor is enrolled by their facility's admin; an unregistered phone number
  can authenticate but will have no `staffId` and will fail every doctor route with
  `403 WRONG_ROLE`.
- **Front desk, pharmacy and lab roles**, walk-in patient registration, and moving a facility's details
  after it is created (there is no `PATCH /api/facilities/{id}`).
- **Pagination on the doctor lists.** Search caps at 20 and the history lists cap at 15 per kind
  inside the summary, but the list endpoints return everything.

### Known behaviour gaps in the staff module

Found in review and not fixed yet. Each needs a product decision more than code.

- **`isNewUser` is about the patient profile, not the account.** `POST /auth/verify` reports
  `isNewUser: true` for every doctor who has not completed patient onboarding. The doctor web app
  should ignore the flag and call `GET /api/staff/profiles/me` instead.
- **The account role is never lowered.** Deactivating a doctor at their last facility stops every
  doctor route for them, but the account's `role` stays `DOCTOR`.
- **Creating a facility is the one write whose audit row cannot name a person.** The admin key has no
  identity, so the row records whichever account's token accompanied it. Everything inside a facility
  is audited against the admin or doctor who did it.
- **Acting facility is a header, not a login.** A doctor at several facilities chooses the facility per
  request with `X-Facility-Id`; a WebSocket subscription is checked against the `staffId` in the topic
  instead.
- **Presence status changes are not audited**, deliberately: they change many times a day.

### Deliberately undocumented routes

`common/controllers/S3TestController.java` exposes `POST /api/test/s3/upload`,
`GET /api/test/s3/download/{fileKey}` and `DELETE /api/test/s3/delete/{fileKey}`. They are omitted
from the sections above and from the Postman collection on purpose: no client should call them.
[PR #19](https://github.com/carecontext/Backend/pull/19) deletes the controller; until it merges,
the routes still exist on the stack branches.

They are worth a second look before any production deploy. They are behind authentication, like
everything else, but they carry no ownership check, so **any** logged-in user could read or delete
an arbitrary object by key — including another patient's prescription scan. Guarding or removing
them is a separate change from this documentation pass.

### Dead code worth noting

`prescription/controller/MedicalDocumentController.java` contains only a package declaration. It is
pre-existing and harmless, and is left alone here.
