# CareContext — Front Desk API Contract

Every API built for the December front desk release, on branch `feat/front-desk-apis`: the reception desk,
the facility admin's trail, the patient app's view of what the desk did, and the super admin console. For
each route it gives who may call it, the request, every response the route can give, and the status code of
each.

Every path, field, status code, error code and error text below was read off the code, then checked against
a running server on 8 Nov 2026. The flows were run end to end with the standalone Postman collection
`CareContext-Front-Desk.postman_collection.json` (12 folders, 176 of 176 checks passing) and three live
test scripts (155, 184 and 25 checks, all passing).

The full contract for the rest of the product (login, the doctor's screens, the patient app) is
`doctor-dashboard-api-contract.md` in this folder. This file repeats only what the front desk needs from it.

## Contents

1. [Basics](#1-basics)
2. [Who may call what](#2-who-may-call-what)
3. [Route index](#3-route-index)
4. [Departments](#4-departments)
5. [Doctors at the desk](#5-doctors-at-the-desk)
6. [Patients: find and register](#6-patients-find-and-register)
7. [Consent at the desk](#7-consent-at-the-desk)
8. [Visits and tokens](#8-visits-and-tokens)
9. [The fee box](#9-the-fee-box)
10. [The desk home's counts](#10-the-desk-homes-counts)
11. [Papers before the doctor](#11-papers-before-the-doctor)
12. [After the doctor: tests, reports and the paper prescription](#12-after-the-doctor-tests-reports-and-the-paper-prescription)
13. [The facility admin's trail](#13-the-facility-admins-trail)
14. [Patient app: visits and a relative's prescriptions](#14-patient-app-visits-and-a-relatives-prescriptions)
15. [Super admin console](#15-super-admin-console)
16. [Existing routes that changed for the front desk](#16-existing-routes-that-changed-for-the-front-desk)
17. [Error codes](#17-error-codes)
18. [Enums](#18-enums)
19. [What the audit log records](#19-what-the-audit-log-records)

---

## 1. Basics

### Base URL and paths

Local development runs on `http://localhost:8080`. There is no `/v1` prefix. Every desk route lives under

```
/api/facilities/{facilityId}/desk
```

and is written `…/desk/...` in this file. The facility is in the path, so the desk never sends
`X-Facility-Id`.

### Headers

| Header | When | Value |
| --- | --- | --- |
| `Authorization` | every route | `Bearer <accessToken>` from `POST /auth/verify` |
| `Content-Type` | JSON bodies | `application/json` |
| `Content-Type` | uploads | `multipart/form-data`, the field is always called `files` |
| `X-Admin-Key` | only `POST /api/platform/admins`, to create the first super admin | the server's `ADMIN_API_KEY` |

### A successful response

Every route in this file wraps its result in the same envelope (the `/api/prescriptions` routes of
[14.2](#142-a-relatives-prescriptions-patientid-on-apiprescriptions) keep the shapes they always had). Fields
that are `null` at the top level are left out:

```json
{
  "status": "success",
  "data": { }
}
```

Read the result from `data`. The two `DELETE` routes of the super admin console return no data, only a
`message`:

```json
{ "status": "success", "message": "Super admin removed" }
```

### An error response

An error the application raises on purpose carries a machine-readable code **in `message`**, and a sentence
for people in `error`:

```json
{
  "status": "error",
  "message": "CONSENT_REQUIRED",
  "error": "Record the patient's consent to store health data before issuing a token"
}
```

A client switches on `message` and may show `error`. In the tables below, each error row is a complete
response: its status, its `message` and its `error` text. A row whose `message` is "—" has no code and its
body has only `status` and `error`.

### Errors every route can give

These come from the framework rather than from the route, so they are not repeated in every table.

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `Request validation failed: <field>: <rule>; <field>: <rule>` | a JSON body field breaks a rule in the request tables (missing, too long, out of range) |
| 400 | — | `The request payload is malformed or contains invalid JSON. Please verify the structure and data types of your request body.` | the body is not JSON, or a field has the wrong type, or an enum value is not in the list (for example `"gender": "ROBOT"`) |
| 400 | — | `The request is missing required fields. Please verify that all mandatory parameters are provided.` | a required query parameter is missing |
| 400 | — | `Parameter '<name>' must be a valid <Type>.` | a path or query value cannot be read: an id that is not a UUID, a date not written `yyyy-MM-dd`, an unknown enum value, a page that is not a number |
| 400 | — | `The request is missing the 'files' file field.` | an upload without a `files` field |
| 400 | — | `Uploaded file exceeds the maximum allowed size.` | a file over 10 MB, or a request over 50 MB |
| 401 | see below | | the access token is malformed, expired or revoked |
| 403 | (empty body) | | no `Authorization` header at all |
| 404 | — | `The requested endpoint does not exist.` | a path that does not exist |
| 405 | — | `HTTP method '<METHOD>' is not supported for this endpoint.` | a wrong method on an existing path |
| 409 | — | `This record was changed by another request at the same time. Reload and try again.` | two requests changed the same record at the same moment and this one lost; nothing was saved |
| 409 | — | `The request conflicts with existing data. A duplicate or invalid reference may have been provided.` | a database rule refused the write |
| 415 | — | `Content-Type '<type>' is not supported. Use 'application/json'.` | a JSON route sent something else |
| 500 | — | `An unexpected error occurred. Please try again later.` | a bug; the server logs the details |

**The 401 for a bad access token has a different shape**, because it is answered before the request reaches
the application:

```json
{ "code": "TOKEN_INVALID", "data": null, "error": { "message": "Invalid access token", "details": null } }
```

On 401 a client refreshes the token (`POST /auth/token/refresh`) and retries. On 403 it does not retry. Only
one route in this file gives a 401 in the normal envelope, and that one is about the patient's OTP, not the
caller's session: see [7](#7-consent-at-the-desk).

### Upload rules

The desk's uploads take 1 to 5 files in the field `files`. Each must be a non-empty PDF, JPEG or PNG whose
bytes really are that type; the file name and the declared type are not trusted.

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | `INVALID_FILES` | `Attach between 1 and 5 files` | no file, or more than 5 |
| 400 | `INVALID_FILE_TYPE` | `Only non-empty PDF, JPEG and PNG files are allowed` | an empty file, or one that is not really a PDF, JPEG or PNG |
| 502 | `UPLOAD_FAILED` | `Could not store the file` | the file store refused the file; nothing was saved, try again |

### Dates, times and money

| Kind | Format | Example |
| --- | --- | --- |
| Date | `yyyy-MM-dd` | `2026-11-07` |
| Time of day | `HH:mm:ss` (a request may also send `HH:mm`) | `09:00:00` |
| Timestamp | ISO-8601 instant in UTC | `2026-11-07T04:16:25.492Z` |
| Money | whole **paise** | `60000` is ₹600 |

"Today" is always the date in India (`Asia/Kolkata`). Timestamps are UTC, so a screen converts them before
showing them. A doctor's `consultationFee` on their staff profile stays in rupees; the desk always gets it
converted to paise.

### Words used here

- **Visit**: an appointment. The desk's routes call its id `visitId`; it is the same id as `appointmentId`
  everywhere else.
- **Sitting**: one block of a doctor's hours on a date: the weekly hours for that weekday, replaced by
  `MODIFIED_HOURS` on a date that has them, plus any `EXTRA_HOURS`. A `DAY_OFF` has none. A split shift is
  two sittings.
- **Token**: a patient's number in a sitting: 1, 2, 3, starting again in every sitting. A cancelled number
  is never handed out again.
- **Booking kind**: `TOKEN_WALK_IN` (came to the desk today), `TOKEN_PHONE` (booked by phone, for today or a
  later day) or `SLOT` (booked in the patient app). For a token, the visit's time is its sitting's start.
- **The phone's owner**: the person who logs in with a phone number. Their relatives (spouse, child, parent,
  other) have records on the same phone, as family records in the app.

---

## 2. Who may call what

| Caller | How they get access | What they may do |
| --- | --- | --- |
| **Front desk** | enrolled at the facility with `staffType: FRONT_DESK` | every `…/desk` route except the trail |
| **Facility admin** | enrolled with `staffType: FACILITY_ADMIN` | every `…/desk` route, and the only one who may read the trail, change a fee box after the visit's day and replace a paper prescription after the day it was uploaded |
| **Doctor of the facility** | enrolled with `staffType: DOCTOR` | every `…/desk` route except the trail: a doctor who runs their own clinic is their own desk |
| **Patient** | anyone who logs in | `GET /api/appointments/mine` and the `/api/prescriptions` routes, for the records on their own account |
| **Super admin** | added in the console ([15](#15-super-admin-console)) | every `/api/platform` route |

The rules every desk route follows:

- **Only this facility.** The caller needs a front desk, admin or doctor role at the facility in the path
  that has not been removed. Anyone else gets `403 ACCESS_DENIED`. So does everyone when the facility does
  not exist or is suspended.
- **Only this facility's visits and doctors.** A `visitId` or `doctorId` of another facility is
  `403 ACCESS_DENIED`; a `visitId` that does not exist is `404 VISIT_NOT_FOUND`.
- **Nothing clinical.** The desk sees a patient's name, age, sex, relationship and phone, and a visit's token,
  status and fee. The only clinical thing it sees is the *names* of the tests the doctor ordered, so it can
  attach their reports. It cannot open any prescription, report or vitals history it uploads.
- **Not on your own phone.** Staff do not act on the records on their own phone number (their own and their
  family's): searching, registering, recording consent and uploading are `403 OWN_PHONE` there, and another
  staff member or the app has to do it.
- **Same day for the desk, any day for the admin.** Front desk and doctors change a fee box only on the
  visit's day, and replace a paper prescription only on the day it was uploaded. The admin can on any day.

A super admin is not a staff role: it opens no `…/desk` route and no patient record.

---

## 3. Route index

`…/desk` is `/api/facilities/{facilityId}/desk`. **FD** front desk, **FA** facility admin, **DR** a doctor
of the facility.

| # | Method | Path | Who | Success |
| --- | --- | --- | --- | --- |
| 4.1 | GET | `/api/departments` | anyone signed in | 200 |
| 5.1 | GET | `…/desk/doctors` | FD, FA, DR | 200 |
| 6.1 | GET | `…/desk/patients?phone=` | FD, FA, DR | 200 |
| 6.2 | POST | `…/desk/patients` | FD, FA, DR | 201, or 200 when already registered |
| 7.1 | POST | `…/desk/patients/{patientId}/consents` | FD, FA, DR | 201 |
| 8.1 | POST | `…/desk/visits` | FD, FA, DR | 201 |
| 8.2 | GET | `…/desk/visits` | FD, FA, DR | 200 |
| 8.3 | PATCH | `…/desk/visits/{visitId}/check-in` | FD, FA, DR | 200 |
| 8.4 | PATCH | `…/desk/visits/{visitId}/no-show` | FD, FA, DR | 200 |
| 8.5 | PATCH | `…/desk/visits/{visitId}/cancel` | FD, FA, DR | 200 |
| 8.6 | PATCH | `…/desk/visits/{visitId}/complete` | FD, FA, DR | 200 |
| 9.1 | PATCH | `…/desk/visits/{visitId}/payment` | FD, DR on the visit's day; FA any day | 200 |
| 10.1 | GET | `…/desk/summary` | FD, FA, DR | 200 |
| 11.1 | POST | `…/desk/visits/{visitId}/past-prescriptions` | FD, FA, DR | 201 |
| 12.1 | GET | `…/desk/visits/{visitId}/ordered-tests` | FD, FA, DR | 200 |
| 12.2 | POST | `…/desk/visits/{visitId}/lab-reports/{investigationId}` | FD, FA, DR | 201 |
| 12.3 | POST | `…/desk/visits/{visitId}/prescription` | FD, FA, DR | 201 |
| 12.4 | PUT | `…/desk/visits/{visitId}/prescription` | FD, DR on the upload day; FA any day | 200 |
| 13.1 | GET | `…/desk/trail` | **FA only** | 200 |
| 14.1 | GET | `/api/appointments/mine` | patient | 200 |
| 14.2 | any | `/api/prescriptions/...?patientId=` | patient | as before |
| 15.1 | GET | `/api/platform/me` | anyone signed in | 200 |
| 15.2 | GET | `/api/platform/admins` | super admin | 200 |
| 15.3 | POST | `/api/platform/admins` | super admin, or the admin key for the first one | 201 |
| 15.4 | DELETE | `/api/platform/admins/{userId}` | super admin | 200 |
| 15.5 | GET | `/api/platform/facilities` | super admin | 200 |
| 15.6 | POST | `/api/platform/facilities` | super admin | 201 |
| 15.7 | PATCH | `/api/platform/facilities/{facilityId}` | super admin | 200 |
| 15.8 | GET | `/api/platform/facilities/{facilityId}/staff` | super admin | 200 |
| 15.9 | POST | `/api/platform/facilities/{facilityId}/staff` | super admin | 201 |
| 15.10 | PATCH | `/api/platform/facilities/{facilityId}/staff/{staffId}` | super admin | 200 |
| 15.11 | DELETE | `/api/platform/facilities/{facilityId}/staff/{staffId}` | super admin | 200 |
| 15.12 | GET | `/api/platform/audit` | super admin | 200 |

The desk screen also uses routes built before this release, unchanged except as noted in
[16](#16-existing-routes-that-changed-for-the-front-desk): vitals (`POST /api/vitals`) and a doctor's
weekly hours and date overrides (`/api/staff/profiles/{staffId}/availability` and `/overrides`).

---

## 4. Departments

### 4.1 GET /api/departments

The fixed list of departments a doctor can be put in, always in this order. Anyone signed in.

**Request:** no parameters.

**Responses**

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 200 | | | always |

**200**

```json
{
  "status": "success",
  "data": [
    { "code": "GENERAL_MEDICINE", "name": "General Medicine" },
    { "code": "PAEDIATRICS", "name": "Paediatrics" },
    { "code": "OBSTETRICS_GYNAECOLOGY", "name": "Obstetrics and Gynaecology" },
    { "code": "ORTHOPAEDICS", "name": "Orthopaedics" },
    { "code": "CARDIOLOGY", "name": "Cardiology" },
    { "code": "DERMATOLOGY", "name": "Dermatology" },
    { "code": "ENT", "name": "ENT" },
    { "code": "OPHTHALMOLOGY", "name": "Ophthalmology" },
    { "code": "PSYCHIATRY", "name": "Psychiatry" },
    { "code": "NEUROLOGY", "name": "Neurology" },
    { "code": "GENERAL_SURGERY", "name": "General Surgery" },
    { "code": "PULMONOLOGY", "name": "Pulmonology" },
    { "code": "GASTROENTEROLOGY", "name": "Gastroenterology" },
    { "code": "NEPHROLOGY", "name": "Nephrology" },
    { "code": "UROLOGY", "name": "Urology" },
    { "code": "ENDOCRINOLOGY", "name": "Endocrinology" },
    { "code": "ONCOLOGY", "name": "Oncology" },
    { "code": "DENTAL", "name": "Dental" }
  ]
}
```

Send `code` wherever a department is asked for. The list is the same for every facility; adding one is a
code change. The admin puts a doctor in a department with `department` when enrolling or editing them
([16](#16-existing-routes-that-changed-for-the-front-desk)).

---

## 5. Doctors at the desk

### 5.1 GET …/desk/doctors

The doctor dropdown: the facility's doctors on a date, with their sittings, how many tokens each sitting has
and the next token number.

**Request**

| In | Name | Type | Required | Notes |
| --- | --- | --- | --- | --- |
| path | `facilityId` | UUID | yes | |
| query | `date` | date | no | defaults to today |
| query | `department` | department code | no | only doctors in this department |

```
GET /api/facilities/5b1e7c2a-9d34-4f6b-8a21-3c7d9e0f1a22/desk/doctors?date=2026-11-07&department=CARDIOLOGY
```

**Responses**

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 200 | | | the doctors, by name; an empty list when none match |
| 400 | — | `Parameter 'date' must be a valid LocalDate.` | `date` is not `yyyy-MM-dd` |
| 400 | — | `Parameter 'department' must be a valid Department.` | `department` is not a code from [4.1](#41-get-apidepartments) |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | the caller is not FD, FA or DR here, or the facility is suspended or does not exist |

**200**

```json
{
  "status": "success",
  "data": [
    {
      "staffId": "a4e8c2f6-3b1d-4a7e-9c5b-8d2e6f1a3c57",
      "fullName": "Dr Riya Nair",
      "department": "CARDIOLOGY",
      "departmentName": "Cardiology",
      "specialty": "Interventional cardiology",
      "roomNumber": "12",
      "consultationFeePaise": 60000,
      "status": "ACTIVE",
      "currentStatus": "AVAILABLE",
      "sittings": [
        { "start": "09:00:00", "end": "13:00:00", "tokensIssued": 3, "nextToken": 5, "waiting": 1 },
        { "start": "17:00:00", "end": "20:00:00", "tokensIssued": 0, "nextToken": 1, "waiting": 0 }
      ],
      "tokensIssued": 3,
      "waiting": 1
    }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `status` | the doctor's profile: `ACTIVE` or `ON_LEAVE`. Removed doctors are not listed |
| `currentStatus` | what the doctor set today: `AVAILABLE`, `IN_CONSULTATION`, `AWAY`, `OFF_TODAY` or `OFFLINE` |
| `consultationFeePaise` | the doctor's fee in paise, to fill the fee box; `null` when the admin set no fee |
| `sittings` | the doctor's sittings on `date`, in order; empty on a day off or a day with no hours. Send a sitting's `start` as `sittingStart` when issuing a token |
| `sittings[].tokensIssued` | tokens in the sitting that are not cancelled |
| `sittings[].nextToken` | the number the next token in the sitting gets. In the example token 4 was cancelled, so the next is 5 |
| `sittings[].waiting` | visits timed in the sitting that are `CHECKED_IN` or `WAITING`, app bookings included |
| `tokensIssued`, `waiting` | the same for the whole day |

---

## 6. Patients: find and register

### 6.1 GET …/desk/patients?phone=

The records on one phone number: the phone's owner first, then their relatives in the order they were added.

**Request**

| In | Name | Type | Required | Notes |
| --- | --- | --- | --- | --- |
| path | `facilityId` | UUID | yes | |
| query | `phone` | string | yes | a whole number. Ten digits get `+91`; `0` or `91` before ten digits is understood; anything else must be E.164 (`+` and the country code) |

```
GET /api/facilities/5b1e7c2a-9d34-4f6b-8a21-3c7d9e0f1a22/desk/patients?phone=9876543210
```

There is no search by part of a number or by name.

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `The request is missing required fields. Please verify that all mandatory parameters are provided.` | no `phone` |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | not FD, FA or DR here |
| 400 | `INVALID_PHONE` | `Enter the full phone number: 10 digits, or + and the country code` | the number cannot be read |
| 403 | `OWN_PHONE` | `You cannot act on records on your own phone number; ask another staff member` | it is the caller's own phone |
| 429 | `SEARCH_LIMIT_REACHED` | `Too many phone searches in the last hour; try again later` | this staff member already searched 60 times in the last hour |
| 200 | | | the records, or an empty list |

**200**, a phone with records

```json
{
  "status": "success",
  "data": {
    "phone": "+919876543210",
    "accountExists": true,
    "records": [
      { "patientId": "0c9a6e1d-2f47-4b8e-9a3c-7e5d1b2f4a60", "fullName": "Anita Kumar", "age": 40,
        "dobEstimated": true, "gender": "FEMALE", "relationship": "SELF", "owner": true },
      { "patientId": "7d2f4b8e-1c6a-4e9d-b3a5-2f8c6e0d9b13", "fullName": "Arjun Kumar", "age": 8,
        "dobEstimated": false, "gender": "MALE", "relationship": "CHILD", "owner": false }
    ]
  }
}
```

**200**, a phone nobody has registered

```json
{ "status": "success", "data": { "phone": "+919876500000", "accountExists": false, "records": [] } }
```

- `phone` is the number as stored, in E.164.
- `accountExists` is true when someone already logs in with the number, even if it has no records yet.
  An empty `records` means the person has to be registered ([6.2](#62-post-deskpatients)).
- `age` is in whole years, `null` when the record has no date of birth. `dobEstimated` is true when the
  desk registered the person from an age; for the phone's owner it turns false once they set their date of
  birth in the app.
- The limit of 60 searches an hour is per staff member, and the oldest search must be an hour old before
  another is allowed. Searches refused with `INVALID_PHONE` or `OWN_PHONE` do not count. The count lives in
  the server's memory, so it starts again when the server restarts.

### 6.2 POST …/desk/patients

Registers a person under the phone they will log in with: the phone's owner (`SELF`) or a relative. If
nobody logs in with the number yet, the account is created now and the patient gets in later with the
normal OTP login; nothing is sent to them.

**Request body**

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `phone` | string | yes | as in [6.1](#61-get-deskpatientsphone) |
| `fullName` | string | yes | at most 100 characters, with at least one letter |
| `gender` | `MALE`, `FEMALE`, `OTHER` | yes | |
| `relationship` | `SELF`, `SPOUSE`, `CHILD`, `PARENT`, `OTHER` | yes | `SELF` is the phone's owner |
| `dateOfBirth` | date | one of these two | not in the future, at most 120 years ago |
| `ageYears` | integer | one of these two | 0 to 120; stored as a date of birth that many years before today, marked estimated |
| `bloodGroup` | string | no | `A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+` or `O-` |
| `emergencyContactName` | string | no | at most 100 characters |
| `emergencyContactPhone` | string | no | read like `phone` |

```json
{
  "phone": "9876543210",
  "fullName": "Anita Kumar",
  "gender": "FEMALE",
  "ageYears": 40,
  "relationship": "SELF",
  "bloodGroup": "B+",
  "emergencyContactName": "Ravi Kumar",
  "emergencyContactPhone": "9123456789"
}
```

A relative on the same phone:

```json
{ "phone": "9876543210", "fullName": "Arjun Kumar", "gender": "MALE",
  "dateOfBirth": "2018-03-14", "relationship": "CHILD" }
```

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `Request validation failed: phone: must not be blank; fullName: must not be blank; ...` | a field breaks the rules above. Example from an empty body: `Request validation failed: phone: must not be blank; fullName: must not be blank; relationship: must not be null; gender: must not be null` |
| 400 | — | `The request payload is malformed or contains invalid JSON. ...` | `gender` or `relationship` is not in the list |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | not FD, FA or DR here |
| 400 | `INVALID_PHONE` | `Enter the full phone number: 10 digits, or + and the country code` | `phone` cannot be read |
| 403 | `OWN_PHONE` | `You cannot act on records on your own phone number; ask another staff member` | it is the caller's own phone |
| 400 | `DOB_OR_AGE_REQUIRED` | `Give either the date of birth or the age, not both` | both or neither of `dateOfBirth` and `ageYears` |
| 400 | `INVALID_DOB` | `Date of birth is not valid` | `dateOfBirth` is in the future or more than 120 years ago |
| 400 | `INVALID_PHONE` | `Enter the full phone number: 10 digits, or + and the country code` | `emergencyContactPhone` cannot be read |
| 200 | | | the phone already holds someone with the same name (ignoring case and extra spaces) and the same year of birth: the existing record comes back and nothing is created |
| 409 | `OWNER_ALREADY_REGISTERED` | `This phone already has its owner's record; register this person as a relative` | `relationship: SELF` and the phone already has its owner's record |
| 201 | | | the record was created |

**201** (and **200**, same shape)

```json
{
  "status": "success",
  "data": {
    "patientId": "0c9a6e1d-2f47-4b8e-9a3c-7e5d1b2f4a60",
    "fullName": "Anita Kumar",
    "age": 40,
    "dobEstimated": true,
    "gender": "FEMALE",
    "relationship": "SELF",
    "owner": true
  }
}
```

- Two desks registering the same person at the same moment make one record: the second gets the 200.
- Registering the owner also gives the account its name if it had none.
- Registering does not record consent, and a token needs it: that is [7.1](#71-post-deskpatientspatientidconsents).

---

## 7. Consent at the desk

### 7.1 POST …/desk/patients/{patientId}/consents

Records a consent decision for a patient, by the OTP the patient reads out or ticked by the desk with a
reason. The consent is stored on the account that owns the phone, exactly as if the patient gave it in the
app: it covers every relative on that phone, and the patient sees it in the app.

**Request**

| In | Name | Type | Required | Rules |
| --- | --- | --- | --- | --- |
| path | `patientId` | UUID | yes | any record on the phone |
| body | `type` | `HEALTH_DATA_POLICY` or `SHARE_HISTORY_WITH_DOCTORS` | yes | the first is needed for a token; the second lets the doctor see other hospitals' records during the consultation |
| body | `action` | `GRANTED` or `REVOKED` | no | defaults to `GRANTED` |
| body | `method` | `DESK_OTP` or `DESK_ATTESTED` | yes | |
| body | `firebaseToken` | string | for `DESK_OTP` | the Firebase ID token from the OTP the patient read out |
| body | `reason` | string | for `DESK_ATTESTED` | at most 255 characters |

By OTP. The desk screen sends an OTP to the phone the record is on with Firebase phone sign-in, the patient
reads it out, and the desk sends the Firebase ID token that comes back:

```json
{ "type": "HEALTH_DATA_POLICY", "action": "GRANTED", "method": "DESK_OTP", "firebaseToken": "<Firebase ID token>" }
```

Ticked by the desk, for a patient who has no phone with them:

```json
{ "type": "HEALTH_DATA_POLICY", "method": "DESK_ATTESTED", "reason": "Patient has no phone with them" }
```

Withdrawing history sharing (ticking may withdraw it, never grant it):

```json
{ "type": "SHARE_HISTORY_WITH_DOCTORS", "action": "REVOKED", "method": "DESK_ATTESTED", "reason": "Asked at the desk" }
```

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `Request validation failed: ...` | `type` or `method` missing, `reason` over 255 characters |
| 400 | — | `The request payload is malformed or contains invalid JSON. ...` | `type`, `action` or `method` not in its list |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | not FD, FA or DR here |
| 404 | `PATIENT_NOT_FOUND` | `Patient not found` | no such record |
| 403 | `OWN_PHONE` | `You cannot record consent for records on your own phone number; ask another staff member` | the record is on the caller's own phone |
| 400 | `CONSENT_TYPE_NOT_ALLOWED` | `The desk records only the health data policy and history sharing` | `type` is `TERMS_OF_SERVICE` or `PRIVACY_POLICY` |
| 400 | `INVALID_METHOD` | `The desk records consent by OTP or ticked with a reason` | `method: APP` (that is for the app) |
| | | | **`DESK_OTP` only:** |
| 400 | `OTP_TOKEN_REQUIRED` | `OTP consent needs the token from the OTP the patient read out` | no `firebaseToken` |
| 429 | `OTP_LIMIT_REACHED` | `Too many OTP consent attempts in the last hour; try again later or tick consent with a reason` | this staff member already sent 20 OTP tokens in the last hour |
| 401 | `TOKEN_INVALID` or `TOKEN_EXPIRED` | Firebase's own text | the Firebase token is not valid. **This is the patient's OTP, not the caller's session: do not refresh the access token or sign the desk out** |
| 403 | `OTP_PHONE_MISMATCH` | `The OTP was not sent to the phone this patient's record is on` | the OTP went to a different phone |
| 400 | `OTP_TOO_OLD` | `This OTP is more than five minutes old; send a new one` | the OTP was completed more than 5 minutes ago |
| | | | **`DESK_ATTESTED` only:** |
| 400 | `REASON_REQUIRED` | `Ticked consent needs a reason, such as: patient has no phone with them` | no `reason`, or only spaces |
| 400 | `ATTESTED_CANNOT_SHARE_HISTORY` | `Ticked consent cannot turn on history sharing; use the patient's OTP or the app` | ticking `SHARE_HISTORY_WITH_DOCTORS` with `GRANTED` |
| 201 | | | recorded |

**201**

```json
{
  "status": "success",
  "data": {
    "consentId": "1a7e3c9f-4b6d-4e2a-9f8c-3d5b7a1e6c94",
    "patientId": "0c9a6e1d-2f47-4b8e-9a3c-7e5d1b2f4a60",
    "type": "HEALTH_DATA_POLICY",
    "action": "GRANTED",
    "method": "DESK_OTP",
    "version": "2026-v1",
    "recordedAt": "2026-11-07T05:10:00.120Z"
  }
}
```

- `version` is the active policy version; the desk does not send one.
- The consent keeps how it was taken (`DESK_OTP` or `DESK_ATTESTED`), who took it and the reason. Ticked
  consents appear on the admin's trail ([13](#13-the-facility-admins-trail)).
- Every OTP attempt that gets past `OTP_TOKEN_REQUIRED` counts toward the 20 an hour, valid or not.

---

## 8. Visits and tokens

Every visit route answers with the same visit, shown once here:

```json
{
  "visitId": "e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80",
  "date": "2026-11-07",
  "time": "09:00:00",
  "token": 4,
  "bookingKind": "TOKEN_WALK_IN",
  "status": "CHECKED_IN",
  "checkedInAt": "2026-11-07T04:16:25.492Z",
  "patient": {
    "patientId": "0c9a6e1d-2f47-4b8e-9a3c-7e5d1b2f4a60",
    "fullName": "Anita Kumar",
    "age": 40,
    "gender": "FEMALE",
    "phone": "+919876543210"
  },
  "doctor": {
    "staffId": "a4e8c2f6-3b1d-4a7e-9c5b-8d2e6f1a3c57",
    "fullName": "Dr Riya Nair",
    "department": "CARDIOLOGY"
  },
  "payment": { "status": "UNPAID", "mode": null, "feePaise": 60000, "freeReason": null, "paidAt": null }
}
```

| Field | Meaning |
| --- | --- |
| `time` | a token's sitting start, or an app booking's slot |
| `token` | the number in the sitting; `null` for an app booking (`bookingKind: SLOT`) |
| `status` | `SCHEDULED`, `CHECKED_IN`, `WAITING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED` or `NO_SHOW` |
| `checkedInAt` | when the patient was checked in; `null` before |
| `patient.phone` | the phone the record is on (its owner's) |
| `payment` | the fee box ([9](#9-the-fee-box)). `feePaise` starts as the doctor's fee |

Nothing clinical is included; the chief complaint goes to the doctor but is not shown back to the desk.

### 8.1 POST …/desk/visits

Issues a token: a walk-in, checked in at once, or a phone booking for today or a later day.

**Request body**

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `patientId` | UUID | yes | |
| `doctorId` | UUID | yes | a doctor's `staffId` at this facility |
| `date` | date | yes | today or later; a walk-in only today |
| `sittingStart` | time | yes | the `start` of one of the doctor's sittings on `date`, from [5.1](#51-get-deskdoctors) |
| `walkIn` | boolean | yes | `true` for a walk-in, `false` for a phone booking |
| `chiefComplaint` | string | no | at most 1000 characters; goes to the doctor |

```json
{
  "patientId": "0c9a6e1d-2f47-4b8e-9a3c-7e5d1b2f4a60",
  "doctorId": "a4e8c2f6-3b1d-4a7e-9c5b-8d2e6f1a3c57",
  "date": "2026-11-07",
  "sittingStart": "09:00:00",
  "walkIn": true,
  "chiefComplaint": "Fever since two days"
}
```

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `Request validation failed: ...` | a required field is missing, or `chiefComplaint` is over 1000 characters |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | not FD, FA or DR here |
| 403 | `ACCESS_DENIED` | `That doctor does not work at this facility` | `doctorId` is not a doctor of this facility |
| 404 | `PATIENT_NOT_FOUND` | `Patient not found` | no such record |
| 403 | `CONSENT_REQUIRED` | `Record the patient's consent to store health data before issuing a token` | the phone's owner has not granted `HEALTH_DATA_POLICY`, or withdrew it |
| 400 | `INVALID_DATE` | `A token can be for today or a later day` | `date` is in the past |
| 400 | `WALK_IN_NOT_TODAY` | `A walk-in token is for today; issue a phone booking for a later day` | `walkIn: true` for another day |
| 409 | `DOCTOR_NOT_ACTIVE` | `This doctor is not seeing patients here` | the doctor has been removed |
| 400 | `NOT_A_SITTING` | `The doctor has no sitting starting at that time on that day` | no sitting starts at `sittingStart` on `date` (a day off included) |
| 409 | `VISIT_EXISTS` | `This patient already has token 3 in this sitting` | the patient already has a visit in that sitting that is `SCHEDULED`, `CHECKED_IN`, `WAITING` or `IN_PROGRESS`; the text names their token |
| 201 | | | issued |

**201**, a walk-in: checked in at once, so it is on the doctor's queue straight away

```json
{
  "status": "success",
  "data": {
    "visitId": "e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80", "date": "2026-11-07", "time": "09:00:00", "token": 4,
    "bookingKind": "TOKEN_WALK_IN", "status": "CHECKED_IN", "checkedInAt": "2026-11-07T04:16:25.492Z",
    "patient": { "patientId": "0c9a6e1d-2f47-4b8e-9a3c-7e5d1b2f4a60", "fullName": "Anita Kumar", "age": 40,
                 "gender": "FEMALE", "phone": "+919876543210" },
    "doctor": { "staffId": "a4e8c2f6-3b1d-4a7e-9c5b-8d2e6f1a3c57", "fullName": "Dr Riya Nair", "department": "CARDIOLOGY" },
    "payment": { "status": "UNPAID", "mode": null, "feePaise": 60000, "freeReason": null, "paidAt": null }
  }
}
```

**201**, a phone booking for a later day: it stays `SCHEDULED` until the patient arrives ([8.3](#83-patch-deskvisitsvisitidcheck-in))

```json
{
  "status": "success",
  "data": {
    "visitId": "3c8e1f5a-9b2d-4e7c-a1f6-5d9b3e7c2a18", "date": "2026-11-09", "time": "17:00:00", "token": 1,
    "bookingKind": "TOKEN_PHONE", "status": "SCHEDULED", "checkedInAt": null,
    "patient": { "patientId": "7d2f4b8e-1c6a-4e9d-b3a5-2f8c6e0d9b13", "fullName": "Arjun Kumar", "age": 8,
                 "gender": "MALE", "phone": "+919876543210" },
    "doctor": { "staffId": "a4e8c2f6-3b1d-4a7e-9c5b-8d2e6f1a3c57", "fullName": "Dr Riya Nair", "department": "CARDIOLOGY" },
    "payment": { "status": "UNPAID", "mode": null, "feePaise": 60000, "freeReason": null, "paidAt": null }
  }
}
```

- The token is one more than the highest in that sitting, cancelled tokens included. Tokens for one doctor
  and day are handed out one at a time, so two desks never give the same number.
- A sitting that has already ended today is not refused; the screen should offer the current and later
  sittings.
- A doctor who issues a token for their own sitting is shown on the admin's trail ([13](#13-the-facility-admins-trail)).
- Tokens reach the doctor's queue, open the record to the doctor once checked in, start the AI summary on
  check-in and send queue events, like app bookings. They never take a slot on the doctor's slot grid.

### 8.2 GET …/desk/visits

The queue: every visit of the facility on a day, or on a range of days for the week and calendar views.

**Request**

| In | Name | Type | Required | Notes |
| --- | --- | --- | --- | --- |
| query | `date` | date | no | one day; today when nothing is sent |
| query | `from`, `to` | date | no | a range instead of `date`: both ends included, at most 31 days |
| query | `doctorId` | UUID | no | only this doctor of the facility |

```
GET …/desk/visits?date=2026-11-07
GET …/desk/visits?from=2026-11-03&to=2026-11-09&doctorId=a4e8c2f6-3b1d-4a7e-9c5b-8d2e6f1a3c57
```

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | not FD, FA or DR here |
| 400 | `INVALID_RANGE` | `Give either a date, or both from and to` | `date` together with `from` or `to`, or only one of `from` and `to` |
| 400 | `INVALID_RANGE` | `The range must run forward and cover at most 31 days` | `to` before `from`, or more than 31 days |
| 403 | `ACCESS_DENIED` | `That doctor does not work at this facility` | `doctorId` is not a doctor of this facility |
| 200 | | | the visits, possibly none |

**200**: a list of visits in the shape at the top of [8](#8-visits-and-tokens), ordered by date, time and
number. Every status is included, cancelled and no-shows too, and app bookings as well as tokens:

```json
{
  "status": "success",
  "data": [
    { "visitId": "e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80", "date": "2026-11-07", "time": "09:00:00", "token": 4,
      "bookingKind": "TOKEN_WALK_IN", "status": "CHECKED_IN", "checkedInAt": "2026-11-07T04:16:25.492Z",
      "patient": { "...": "..." }, "doctor": { "...": "..." }, "payment": { "...": "..." } },
    { "visitId": "b5d2a9e7-4c1f-4b6a-8e3d-7f2c9a5b1e64", "date": "2026-11-07", "time": "10:30:00", "token": null,
      "bookingKind": "SLOT", "status": "SCHEDULED", "checkedInAt": null,
      "patient": { "...": "..." }, "doctor": { "...": "..." }, "payment": { "...": "..." } }
  ]
}
```

### 8.3 PATCH …/desk/visits/{visitId}/check-in
### 8.4 PATCH …/desk/visits/{visitId}/no-show
### 8.5 PATCH …/desk/visits/{visitId}/cancel
### 8.6 PATCH …/desk/visits/{visitId}/complete

No body. Each moves the visit on and answers **200** with the visit. They work on app bookings as well as
tokens, and each sends a queue event to the doctor's screen.

| Route | Allowed from | Becomes | Day rule |
| --- | --- | --- | --- |
| check-in | `SCHEDULED` | `CHECKED_IN` | only on the visit's day |
| no-show | `SCHEDULED`, `CHECKED_IN`, `WAITING` | `NO_SHOW` | on or after the visit's day |
| cancel | `SCHEDULED`, `CHECKED_IN`, `WAITING` | `CANCELLED` | any day |
| complete | `CHECKED_IN`, `WAITING` | `COMPLETED` | any day |

**Responses**, checked in this order

| Route | Status | `message` | `error` | When |
| --- | --- | --- | --- | --- |
| all | 403 | `ACCESS_DENIED` | `You do not have access to this resource` | not FD, FA or DR here |
| all | 404 | `VISIT_NOT_FOUND` | `Visit not found` | no such visit |
| all | 403 | `ACCESS_DENIED` | `That visit is not at this facility` | the visit's doctor works at another facility |
| check-in | 400 | `INVALID_APPOINTMENT_STATUS` | `Only a booked visit that has not started can be checked in` | the visit is not `SCHEDULED` |
| check-in | 400 | `NOT_THE_VISIT_DAY` | `A visit can be checked in only on its day` | the visit is on another day |
| check-in | 409 | `DOCTOR_NOT_ACTIVE` | `This doctor is not seeing patients here` | the doctor has been removed |
| no-show | 400 | `INVALID_APPOINTMENT_STATUS` | `Only a visit that has not started can be marked as a no-show` | the visit is `IN_PROGRESS` or has ended |
| no-show | 400 | `NOT_YET_THE_VISIT_DAY` | `A visit can be marked as a no-show only on or after its day` | the visit is on a later day |
| cancel | 400 | `INVALID_APPOINTMENT_STATUS` | `A visit can be cancelled only before the consultation starts` | the visit is `IN_PROGRESS` or has ended |
| complete | 409 | `CONSULTATION_IN_PROGRESS` | `The doctor has this consultation open; they complete it in CareContext` | the visit is `IN_PROGRESS` |
| complete | 400 | `INVALID_APPOINTMENT_STATUS` | `Only a checked-in visit can be completed at the desk` | the visit is `SCHEDULED` or has ended |
| all | 200 | | | done |

**200** after a check-in

```json
{
  "status": "success",
  "data": {
    "visitId": "3c8e1f5a-9b2d-4e7c-a1f6-5d9b3e7c2a18", "date": "2026-11-09", "time": "17:00:00", "token": 1,
    "bookingKind": "TOKEN_PHONE", "status": "CHECKED_IN", "checkedInAt": "2026-11-09T11:32:08.016Z",
    "patient": { "...": "..." }, "doctor": { "...": "..." }, "payment": { "...": "..." }
  }
}
```

- A check-in at the desk records who did it and starts the AI summary, as the patient's own check-in does.
- Completing at the desk is for a visit the doctor handled entirely on paper; it creates no consultation.
  Uploading the visit's paper prescription completes such a visit by itself ([12.3](#123-post-deskvisitsvisitidprescription)).

---

## 9. The fee box

### 9.1 PATCH …/desk/visits/{visitId}/payment

Records what the patient paid for the visit.

**Request body**

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `status` | `PAID`, `FREE`, `REFUNDED`, `UNPAID` | yes | |
| `mode` | `CASH` or `UPI` | for `PAID` | |
| `feePaise` | integer | no | 1 to 10,000,000. For `PAID`, the fee already on the visit is used when left out |
| `freeReason` | `FOLLOW_UP`, `STAFF`, `OTHER` | for `FREE` | |

What each status needs and stores:

| `status` | Request | What it stores |
| --- | --- | --- |
| `PAID` | `{ "status": "PAID", "mode": "UPI", "feePaise": 30000 }` | the mode and the amount; a free reason is cleared |
| `FREE` | `{ "status": "FREE", "freeReason": "FOLLOW_UP" }` | the reason; the mode is cleared. The amount is kept but was not collected |
| `REFUNDED` | `{ "status": "REFUNDED" }` | keeps the mode and the amount, so the size of the refund is known |
| `UNPAID` | `{ "status": "UNPAID" }` | clears the mode, the reason, `paidAt` and who recorded it |

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `Request validation failed: ...` | no `status`, or `feePaise` outside 1 to 10,000,000 |
| 400 | — | `The request payload is malformed or contains invalid JSON. ...` | `status`, `mode` or `freeReason` not in its list |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | not FD, FA or DR here |
| 404 | `VISIT_NOT_FOUND` | `Visit not found` | no such visit |
| 403 | `ACCESS_DENIED` | `That visit is not at this facility` | the visit is at another facility |
| 403 | `PAYMENT_LOCKED` | `The desk can record a fee only on the day of the visit; ask the admin to change it` | front desk or a doctor, on any day but the visit's. The admin is never locked |
| 400 | `VISIT_CLOSED` | `This visit was cancelled or the patient did not come; record a refund instead` | `PAID` on a cancelled or no-show visit |
| 400 | `MODE_REQUIRED` | `Say whether it was paid in cash or by UPI` | `PAID` without `mode` |
| 400 | `FEE_REQUIRED` | `Enter the amount paid` | `PAID` without `feePaise`, and the visit has no fee |
| 400 | `VISIT_CLOSED` | `This visit was cancelled or the patient did not come` | `FREE` on a cancelled or no-show visit |
| 400 | `FREE_REASON_REQUIRED` | `Pick why the visit is free: follow-up, staff or other` | `FREE` without `freeReason` |
| 400 | `NOT_PAID` | `Only a paid visit can be refunded` | `REFUNDED` when the visit is not `PAID` now |
| 200 | | | recorded |

**200**: the visit, with its fee box:

```json
{
  "status": "success",
  "data": {
    "visitId": "e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80", "date": "2026-11-07", "time": "09:00:00", "token": 4,
    "bookingKind": "TOKEN_WALK_IN", "status": "CHECKED_IN", "checkedInAt": "2026-11-07T04:16:25.492Z",
    "patient": { "...": "..." }, "doctor": { "...": "..." },
    "payment": { "status": "PAID", "mode": "UPI", "feePaise": 30000, "freeReason": null,
                 "paidAt": "2026-11-07T04:20:11.873Z" }
  }
}
```

The fee box after each status:

| `status` | `payment` |
| --- | --- |
| `PAID` | `{ "status": "PAID", "mode": "UPI", "feePaise": 30000, "freeReason": null, "paidAt": "2026-11-07T04:20:11.873Z" }` |
| `FREE` | `{ "status": "FREE", "mode": null, "feePaise": 60000, "freeReason": "FOLLOW_UP", "paidAt": "2026-11-07T04:21:40.002Z" }` |
| `REFUNDED` | `{ "status": "REFUNDED", "mode": "UPI", "feePaise": 30000, "freeReason": null, "paidAt": "2026-11-07T06:02:19.551Z" }` |
| `UNPAID` | `{ "status": "UNPAID", "mode": null, "feePaise": 30000, "freeReason": null, "paidAt": null }` |

- `paidAt` is the time of the latest change; the server also keeps who made it. A day's takings are the
  `feePaise` of its `PAID` visits.
- A visit that was paid and then cancelled is refunded with `REFUNDED`, which is allowed on a closed visit.
- Every change is audited as `PAYMENT_RECORDED`, with the fee box before and after.

---

## 10. The desk home's counts

### 10.1 GET …/desk/summary

**Request**

| In | Name | Type | Required | Notes |
| --- | --- | --- | --- | --- |
| query | `date` | date | no | defaults to today |
| query | `doctorId` | UUID | no | only this doctor of the facility |

**Responses**

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | not FD, FA or DR here |
| 403 | `ACCESS_DENIED` | `That doctor does not work at this facility` | `doctorId` is not a doctor of this facility |
| 200 | | | the counts |

**200**

```json
{
  "status": "success",
  "data": {
    "date": "2026-11-07",
    "totalBookings": 6,
    "walkIns": 3,
    "phoneBookings": 2,
    "appBookings": 1,
    "waiting": 2,
    "inProgress": 1,
    "completed": 2,
    "noShow": 1,
    "cancelled": 1
  }
}
```

| Field | Counts |
| --- | --- |
| `totalBookings` | every visit that is not cancelled, no-shows included |
| `walkIns`, `phoneBookings`, `appBookings` | `totalBookings` split by booking kind |
| `waiting` | `CHECKED_IN` and `WAITING` together |
| `inProgress`, `completed`, `noShow`, `cancelled` | visits in that status |

The list behind every count is [8.2](#82-get-deskvisits) for the same day.

---

## 11. Papers before the doctor

### 11.1 POST …/desk/visits/{visitId}/past-prescriptions

The old prescriptions a patient brings to the visit. They are stored on the patient's record as one
prescription with `source: "DESK_PAST"`, linked to the visit, read in the background, and the patient
confirms the medicines in the app.

**Request:** `multipart/form-data`, field `files`, 1 to 5 files ([upload rules](#upload-rules)).

```bash
curl -X POST "http://localhost:8080/api/facilities/5b1e7c2a-9d34-4f6b-8a21-3c7d9e0f1a22/desk/visits/e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80/past-prescriptions" \
  -H "Authorization: Bearer <TOKEN>" -F "files=@old-rx-1.jpg" -F "files=@old-rx-2.pdf"
```

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `The request is missing the 'files' file field.` | no `files` field |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | not FD, FA or DR here |
| 404 | `VISIT_NOT_FOUND` | `Visit not found` | no such visit |
| 403 | `ACCESS_DENIED` | `That visit is not at this facility` | the visit is at another facility |
| 400 | `VISIT_CLOSED` | `This visit was cancelled or the patient did not come` | the visit is `CANCELLED` or `NO_SHOW` |
| 403 | `OWN_PHONE` | `You cannot upload for records on your own phone number; ask another staff member` | the patient is on the caller's own phone |
| 400 | `INVALID_FILES` | `Attach between 1 and 5 files` | |
| 400 | `INVALID_FILE_TYPE` | `Only non-empty PDF, JPEG and PNG files are allowed` | |
| 502 | `UPLOAD_FAILED` | `Could not store the file` | |
| 201 | | | stored |

**201**

```json
{
  "status": "success",
  "data": {
    "visitId": "e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80",
    "prescriptionId": "6b2d8f4a-1e7c-4a9d-b5f3-8c1e6a2d9f70",
    "files": 2,
    "status": "PENDING_CONFIRMATION"
  }
}
```

- The desk cannot open the files afterwards. The patient can, and the doctors of this facility see the
  prescription in their list.
- During the consultation for the same visit the doctor opens its pages without the history-sharing
  consent; papers from an earlier visit still need it.

---

## 12. After the doctor: tests, reports and the paper prescription

### 12.1 GET …/desk/visits/{visitId}/ordered-tests

The tests the doctor ordered in this visit, so the desk can attach the reports the patient brings back. Only
each test's name and whether a report has arrived: no result and no flag.

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | not FD, FA or DR here |
| 404 | `VISIT_NOT_FOUND` | `Visit not found` | no such visit |
| 403 | `ACCESS_DENIED` | `That visit is not at this facility` | the visit is at another facility |
| 200 | | | the tests, in the order they were ordered |

**200**

```json
{
  "status": "success",
  "data": [
    { "investigationId": "c6d1a8f3-7b2e-4f9a-8d4c-1e6b3a9f5d27", "name": "CBC", "status": "RESULT_UPLOADED",
      "orderedAt": "2026-11-07T05:12:40.118Z", "reportsUploaded": 1 },
    { "investigationId": "2e9f5b1c-8a3d-4c7e-9b6f-4d1a7c3e8b52", "name": "Lipid profile", "status": "ORDERED",
      "orderedAt": "2026-11-07T05:12:41.006Z", "reportsUploaded": 0 }
  ]
}
```

**200**, a visit with no tests: the doctor ordered none, never opened the visit in CareContext, or
cancelled the consultation

```json
{ "status": "success", "data": [] }
```

- `status` is `ORDERED` or `RESULT_UPLOADED`. Tests the doctor withdrew are left out.
- `reportsUploaded` counts every report file on the test, whoever uploaded it.

### 12.2 POST …/desk/visits/{visitId}/lab-reports/{investigationId}

A report for one of the tests in [12.1](#121-get-deskvisitsvisitidordered-tests). It lands on the test
exactly as when the patient or the doctor uploads it: the test becomes `RESULT_UPLOADED`, the patient sees
and opens it in the app, and the doctors see it with the patient's tests.

**Request:** `multipart/form-data`, field `files`, 1 to 5 files ([upload rules](#upload-rules)).

```bash
curl -X POST "http://localhost:8080/api/facilities/5b1e7c2a-9d34-4f6b-8a21-3c7d9e0f1a22/desk/visits/e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80/lab-reports/c6d1a8f3-7b2e-4f9a-8d4c-1e6b3a9f5d27" \
  -H "Authorization: Bearer <TOKEN>" -F "files=@cbc.pdf"
```

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `The request is missing the 'files' file field.` | no `files` field |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | not FD, FA or DR here |
| 404 | `VISIT_NOT_FOUND` | `Visit not found` | no such visit |
| 403 | `ACCESS_DENIED` | `That visit is not at this facility` | the visit is at another facility |
| 403 | `OWN_PHONE` | `You cannot upload for records on your own phone number; ask another staff member` | the patient is on the caller's own phone |
| 404 | `INVESTIGATION_NOT_FOUND` | `No such test was ordered in this visit` | the test belongs to another visit, or does not exist, or the visit has no consultation |
| 400 | `INVALID_FILES` | `Attach between 1 and 5 files` | |
| 400 | `INVALID_FILE_TYPE` | `Only non-empty PDF, JPEG and PNG files are allowed` | |
| 502 | `UPLOAD_FAILED` | `Could not store the file` | |
| 400 | `CONSULTATION_CANCELLED` | `Cannot attach reports to a cancelled consultation` | the doctor cancelled the consultation. Its tests with no report were withdrawn then; this is a test that already had one |
| 409 | `INVESTIGATION_WITHDRAWN` | `The doctor withdrew this test` | the doctor withdrew the test |
| 201 | | | attached |

**201**

```json
{
  "status": "success",
  "data": {
    "visitId": "e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80",
    "investigationId": "c6d1a8f3-7b2e-4f9a-8d4c-1e6b3a9f5d27",
    "name": "CBC",
    "status": "RESULT_UPLOADED",
    "files": 1
  }
}
```

- Each file is stored with `uploaderRole: "FRONT_DESK"`, or `"DOCTOR"` when the visit's own doctor uploads
  from the desk screen.
- The desk gets no file id back and cannot open the report: `GET /api/investigations/reports/{id}/file` is
  `403` for it.
- Reports usually come back days later, so the visit may be in any state, completed included.

### 12.3 POST …/desk/visits/{visitId}/prescription

The paper prescription the doctor wrote in this visit, which the desk uploads. It is stored as one
prescription on the visit's patient with `source: "DESK_PAPER"`, linked to the visit, with `doctorName`,
`clinicName` and `issuedDate` taken from the visit: its doctor, this facility and the visit's date. It is read
in the background, which only fills fields that are still empty, and the patient confirms the medicines in
the app before any reminder starts.

**One prescription per visit.** A visit has either the doctor's own prescription from CareContext or the
desk's paper one, never both.

**Request:** `multipart/form-data`, field `files`, 1 to 5 files ([upload rules](#upload-rules)).

```bash
curl -X POST "http://localhost:8080/api/facilities/5b1e7c2a-9d34-4f6b-8a21-3c7d9e0f1a22/desk/visits/e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80/prescription" \
  -H "Authorization: Bearer <TOKEN>" -F "files=@rx-page-1.jpg" -F "files=@rx-page-2.jpg"
```

**What happens, by the state of the visit**

| The visit | Result |
| --- | --- |
| Checked in or waiting, and the doctor never opened it in CareContext | **201**, and the visit is completed: `visitStatus: "COMPLETED"` |
| The doctor has the consultation open and has typed no medicines | **201**, and the visit stays with the doctor: `visitStatus: "IN_PROGRESS"`. The doctor can no longer type an e-prescription, upload a handwritten one or cancel the consultation ([16](#16-existing-routes-that-changed-for-the-front-desk)), and completes it as usual |
| Completed by the doctor without a prescription, or completed at the desk | **201**; nothing else changes: `visitStatus: "COMPLETED"` |
| The doctor issued a prescription in CareContext, typed or handwritten | `409 PRESCRIPTION_EXISTS` |
| The doctor is typing an e-prescription now | `409 PRESCRIPTION_EXISTS` |
| It already has its paper prescription | `409 PAPER_RX_EXISTS`: replace it with [12.4](#124-put-deskvisitsvisitidprescription) |
| Booked but not checked in | `400 NOT_CHECKED_IN` |
| Cancelled, or the patient did not come | `400 VISIT_CLOSED` |

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `The request is missing the 'files' file field.` | no `files` field |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | not FD, FA or DR here |
| 404 | `VISIT_NOT_FOUND` | `Visit not found` | no such visit |
| 403 | `ACCESS_DENIED` | `That visit is not at this facility` | the visit is at another facility |
| 400 | `VISIT_CLOSED` | `This visit was cancelled or the patient did not come` | `CANCELLED` or `NO_SHOW` |
| 400 | `NOT_CHECKED_IN` | `Check the patient in before uploading this visit's prescription` | `SCHEDULED` |
| 403 | `OWN_PHONE` | `You cannot upload for records on your own phone number; ask another staff member` | the patient is on the caller's own phone |
| 409 | `PAPER_RX_EXISTS` | `This visit already has its paper prescription; replace it if it is wrong` | a paper prescription is already on the visit |
| 409 | `PRESCRIPTION_EXISTS` | `The doctor already issued this visit's prescription in CareContext` | the doctor issued one |
| 409 | `PRESCRIPTION_EXISTS` | `The doctor is writing an e-prescription for this visit in CareContext` | the consultation is open and has typed medicines |
| 400 | `INVALID_FILES` | `Attach between 1 and 5 files` | |
| 400 | `INVALID_FILE_TYPE` | `Only non-empty PDF, JPEG and PNG files are allowed` | |
| 502 | `UPLOAD_FAILED` | `Could not store the file` | |
| 201 | | | stored |

**201**, the doctor never opened the visit: it is now completed

```json
{
  "status": "success",
  "data": {
    "visitId": "e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80",
    "prescriptionId": "9f3c1e7a-5d2b-4c8f-a6e1-0b7d3f9c2e45",
    "files": 2,
    "status": "PENDING_CONFIRMATION",
    "visitStatus": "COMPLETED",
    "replacedPrescriptionId": null
  }
}
```

**201**, the doctor has the consultation open

```json
{
  "status": "success",
  "data": {
    "visitId": "e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80",
    "prescriptionId": "9f3c1e7a-5d2b-4c8f-a6e1-0b7d3f9c2e45",
    "files": 1,
    "status": "PENDING_CONFIRMATION",
    "visitStatus": "IN_PROGRESS",
    "replacedPrescriptionId": null
  }
}
```

- `status` is the prescription's: `PENDING_CONFIRMATION` until the patient confirms the medicines.
  `visitStatus` is the visit's after the upload.
- The doctors of this facility see it in their list, and during the same visit's consultation open its
  pages without the history-sharing consent.
- The visit's own doctor may use this route too, from the desk screen.
- The desk and the doctor are served one at a time on the same visit, so they can never both write its
  prescription.

### 12.4 PUT …/desk/visits/{visitId}/prescription

Replaces a wrong paper prescription. The old one is marked `DELETED`: it disappears from the patient's app,
the doctors' lists and the AI summary, and can no longer be opened or confirmed. The new one is stored as in
[12.3](#123-post-deskvisitsvisitidprescription). The visit's status does not change.

**Request:** `multipart/form-data`, field `files`, 1 to 5 files ([upload rules](#upload-rules)).

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `The request is missing the 'files' file field.` | no `files` field |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | not FD, FA or DR here |
| 404 | `VISIT_NOT_FOUND` | `Visit not found` | no such visit |
| 403 | `ACCESS_DENIED` | `That visit is not at this facility` | the visit is at another facility |
| 403 | `OWN_PHONE` | `You cannot upload for records on your own phone number; ask another staff member` | the patient is on the caller's own phone |
| 404 | `PAPER_RX_NOT_FOUND` | `This visit has no paper prescription to replace` | nothing to replace: use [12.3](#123-post-deskvisitsvisitidprescription) |
| 409 | `PRESCRIPTION_CONFIRMED` | `The patient has already confirmed this prescription's medicines; it can no longer be replaced` | the patient confirmed it (it is `ACTIVE` or later) |
| 403 | `PRESCRIPTION_LOCKED` | `After the day it was uploaded, only the facility admin can replace it` | front desk or a doctor, after the day it was uploaded |
| 400 | `INVALID_FILES` | `Attach between 1 and 5 files` | |
| 400 | `INVALID_FILE_TYPE` | `Only non-empty PDF, JPEG and PNG files are allowed` | |
| 502 | `UPLOAD_FAILED` | `Could not store the file` | |
| 200 | | | replaced |

**200**

```json
{
  "status": "success",
  "data": {
    "visitId": "e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80",
    "prescriptionId": "4d8a2c6e-9f1b-4e3d-a7c5-2b6f8d1e4a93",
    "files": 1,
    "status": "PENDING_CONFIRMATION",
    "visitStatus": "COMPLETED",
    "replacedPrescriptionId": "9f3c1e7a-5d2b-4c8f-a6e1-0b7d3f9c2e45"
  }
}
```

- A paper can be replaced while it is `PENDING_CONFIRMATION`, `PROCESSING` or `FAILED`.
- The replacement is audited as `PRESCRIPTION_DELETED` on the old one, with the id of the new one.

---

## 13. The facility admin's trail

### 13.1 GET …/desk/trail

**Facility admin only.** What the admin should review at their facility, newest first: consents the desk
ticked without the patient's OTP, and tokens a doctor issued for their own sitting. OTP consents and tokens
issued by someone else are not on it.

**Request**

| In | Name | Type | Required | Notes |
| --- | --- | --- | --- | --- |
| query | `from` | date | no | first day, included |
| query | `to` | date | no | last day, included |

With neither, it is today. With only one, it is that one day. At most 31 days at a time, and at most 1000
entries.

```
GET …/desk/trail?from=2026-11-01&to=2026-11-07
```

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | the caller is not this facility's admin: **front desk and doctors get this too** |
| 400 | `INVALID_RANGE` | `from must not be after to` | |
| 400 | `INVALID_RANGE` | `The trail covers at most 31 days at a time` | |
| 200 | | | the entries, possibly none |

**200**

```json
{
  "status": "success",
  "data": [
    {
      "auditId": "8e3b6d1f-2c9a-4f7e-b4d8-6a1c9e3f5b27",
      "at": "2026-11-07T10:42:11.305Z",
      "kind": "TICKED_CONSENT",
      "staff": { "id": "d1f7a3c9-5e2b-4b8d-9f6a-3c7e1b5d9a42", "fullName": "Meena Desk", "phone": "+919800000011" },
      "patient": { "id": "f4a9c2e6-8d1b-4e5f-a3c7-9b2d6f1e8a35", "fullName": "Lakshmi Pillai", "phone": "+919800000010" },
      "consentType": "HEALTH_DATA_POLICY",
      "reason": "No phone with her",
      "visitId": null,
      "token": null,
      "visitDate": null
    },
    {
      "auditId": "5c1e8a4d-7f3b-4a2e-9d6c-1b8f4e7a3c60",
      "at": "2026-11-07T10:30:02.441Z",
      "kind": "SELF_ISSUED_TOKEN",
      "staff": { "id": "b7c1d9e3-4a6f-4d2b-8e5c-9f3a1d7b6e28", "fullName": "Dr Asha Rao", "phone": "+919800000012" },
      "patient": { "id": "7d2f4b8e-1c6a-4e9d-b3a5-2f8c6e0d9b13", "fullName": "Arjun Kumar", "phone": "+919876543210" },
      "consentType": null,
      "reason": null,
      "visitId": "e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80",
      "token": 4,
      "visitDate": "2026-11-07"
    }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `kind` | `TICKED_CONSENT` or `SELF_ISSUED_TOKEN` |
| `staff.id` | the staff member's account; `fullName` is the name this facility enrolled them under |
| `patient.id` | the patient record. For a consent it is the phone owner's record, since consent is per phone; `phone` is the phone the record is on |
| `consentType`, `reason` | set for `TICKED_CONSENT` |
| `visitId`, `token`, `visitDate` | set for `SELF_ISSUED_TOKEN` |

The trail is read from the audit log, so it covers everything since the desk started recording the facility
on audit rows.

---

## 14. Patient app: visits and a relative's prescriptions

So a family sees in the app what the desk did for any of them. "The records on the account" are the
caller's own record and the relatives' records on the same phone.

### 14.1 GET /api/appointments/mine

Every visit of the records on the caller's account, newest first: app bookings and desk tokens alike, in
every status.

**Request**

| In | Name | Type | Required | Notes |
| --- | --- | --- | --- | --- |
| query | `patientId` | UUID | no | one record on the caller's account; every record when left out |
| query | `page` | integer | no | **0-based**, default 0 |
| query | `size` | integer | no | 1 to 50, default 20 |

```
GET /api/appointments/mine?patientId=7d2f4b8e-1c6a-4e9d-b3a5-2f8c6e0d9b13&page=0&size=20
```

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `Parameter 'page' must be a valid int.` | `page` or `size` is not a number |
| 400 | `INVALID_PAGE` | `page must be 0 or more` | |
| 400 | `INVALID_PAGE_SIZE` | `size must be between 1 and 50` | |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | `patientId` is not a record on the caller's account |
| 200 | | | the page, possibly empty |

**200**

```json
{
  "status": "success",
  "data": {
    "visits": [
      {
        "visitId": "e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80",
        "patientId": "7d2f4b8e-1c6a-4e9d-b3a5-2f8c6e0d9b13",
        "patientName": "Arjun Kumar",
        "date": "2026-11-07",
        "time": "09:00:00",
        "token": 4,
        "bookingKind": "TOKEN_WALK_IN",
        "status": "COMPLETED",
        "chiefComplaint": "Fever since two days",
        "checkedInAt": "2026-11-07T04:16:25.492Z",
        "doctor": { "staffId": "a4e8c2f6-3b1d-4a7e-9c5b-8d2e6f1a3c57", "fullName": "Dr Riya Nair",
                    "specialty": "Interventional cardiology", "department": "CARDIOLOGY" },
        "facility": { "facilityId": "5b1e7c2a-9d34-4f6b-8a21-3c7d9e0f1a22", "name": "Sunrise Hospital" }
      }
    ],
    "page": 0,
    "size": 20,
    "totalItems": 1,
    "totalPages": 1
  }
}
```

**200**, an account with no records yet

```json
{ "status": "success", "data": { "visits": [], "page": 0, "size": 20, "totalItems": 0, "totalPages": 0 } }
```

- `token` is set only for a desk token, and `time` is then its sitting's start. For an app booking `token`
  is `null` and `time` is the slot.
- Fees are not included.

### 14.2 A relative's prescriptions: `?patientId=` on /api/prescriptions

Every `/api/prescriptions` route of the patient app now takes an optional `patientId` query parameter:

| Method | Path |
| --- | --- |
| POST | `/api/prescriptions/upload` |
| GET | `/api/prescriptions` |
| GET | `/api/prescriptions/{prescriptionId}` |
| GET | `/api/prescriptions/{prescriptionId}/medicines` |
| POST | `/api/prescriptions/{prescriptionId}/medicines` |
| PUT | `/api/prescriptions/{prescriptionId}/medicines/{medicineId}` |
| DELETE | `/api/prescriptions/{prescriptionId}/medicines/{medicineId}` |
| PUT | `/api/prescriptions/{prescriptionId}/medicines/{medicineId}/reminder-times` |
| POST | `/api/prescriptions/{prescriptionId}/activate-reminders` |

```
GET /api/prescriptions?patientId=7d2f4b8e-1c6a-4e9d-b3a5-2f8c6e0d9b13&page=1&size=10
```

Left out, the route works on the caller's own record, exactly as before. Sent, it works on that record: a
parent lists their child's prescriptions (the papers the desk uploaded for the child included), confirms the
medicines, and gets the reminders on their own phone. Requests and successful responses are otherwise
unchanged; see section 15 of `doctor-dashboard-api-contract.md`.

**New responses on these routes**

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 403 | `ACCESS_DENIED` | `You do not have access to this resource` | `patientId` is not a record on the caller's account |
| 403 | `PROFILE_INCOMPLETE` | `Complete your profile to continue` | no `patientId`, and the caller has no record of their own yet (as before) |
| 404 | — | `Prescription not found: <prescriptionId>` | the prescription is not on that record, or it was a paper the desk replaced (`DELETED`) |

A prescription marked `DELETED` is never listed and is `404` on every route.

---

## 15. Super admin console

Named accounts for the CareContext team, who manage every facility. Every route is under `/api/platform`.

**Who may call:** every route except `/me` needs an active super admin, checked on every request. Anyone else
gets:

| Status | `message` | `error` |
| --- | --- | --- |
| 403 | `PLATFORM_ADMIN_REQUIRED` | `Super admin access required` |

A super admin removed by another is refused at once. Being a super admin does not change the account's
`role`, is not a staff profile, and opens no patient record or desk route. The old `X-Admin-Key` routes
(`POST /api/facilities`, `PATCH /api/facilities/{facilityId}/status`) keep working until the console is in
use.

### 15.1 GET /api/platform/me

Whether the signed-in account is a super admin, so a client knows whether to show the console. Any signed-in
account.

**Responses**

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 200 | | | always, for a signed-in caller |

**200**, a super admin

```json
{
  "status": "success",
  "data": { "userId": "9a4c7e2b-6d1f-4b8a-8c3e-5f2a9d7b1e46", "phone": "+919811111111",
            "fullName": "Ops Founder", "platformAdmin": true }
}
```

**200**, anyone else

```json
{
  "status": "success",
  "data": { "userId": "d1f7a3c9-5e2b-4b8d-9f6a-3c7e1b5d9a42", "phone": "+919800000011",
            "fullName": null, "platformAdmin": false }
}
```

### 15.2 GET /api/platform/admins

The active super admins, the longest-serving first.

**Responses**

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 403 | `PLATFORM_ADMIN_REQUIRED` | `Super admin access required` | not a super admin |
| 200 | | | the list |

**200**

```json
{
  "status": "success",
  "data": [
    { "userId": "9a4c7e2b-6d1f-4b8a-8c3e-5f2a9d7b1e46", "phone": "+919811111111", "fullName": "Ops Founder",
      "status": "ACTIVE", "addedBy": "9a4c7e2b-6d1f-4b8a-8c3e-5f2a9d7b1e46", "addedAt": "2026-11-07T10:02:51.004Z" },
    { "userId": "3e8b1d5f-9c2a-4e7b-a6d4-1f5c8b2e9d73", "phone": "+919811111112", "fullName": "Ops One",
      "status": "ACTIVE", "addedBy": "9a4c7e2b-6d1f-4b8a-8c3e-5f2a9d7b1e46", "addedAt": "2026-11-07T10:20:00.512Z" }
  ]
}
```

`addedBy` is the account that made the call. For the first super admin that is whoever called with the
admin key, usually the new super admin themselves.

### 15.3 POST /api/platform/admins

Adds a super admin by the phone they log in with. The account is created if nobody has logged in with that
phone yet.

**Request**

| In | Name | Type | Required | Rules |
| --- | --- | --- | --- | --- |
| header | `X-Admin-Key` | string | only for the first super admin | the server's `ADMIN_API_KEY` |
| body | `phone` | string | yes | E.164, such as `+919811111112` |
| body | `fullName` | string | no | at most 100 characters; set on the account only if it has no name |

```json
{ "phone": "+919811111112", "fullName": "Ops One" }
```

**The first super admin.** Any signed-in account may call this with `X-Admin-Key`, but only while there is no
active super admin. Once one exists the key adds nobody, and super admins add each other without it.

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `Request validation failed: phone: must be E.164 formatted` | `phone` is not E.164 (no code here) |
| 403 | `PLATFORM_ADMIN_REQUIRED` | `Super admin access required` | not a super admin, and no `X-Admin-Key` |
| 403 | `ADMIN_KEY_REQUIRED` | `Valid admin key required` | not a super admin, and the key is wrong |
| 403 | `PLATFORM_ADMIN_REQUIRED` | `A super admin already exists; ask one of them to add you` | the key is right, but a super admin already exists |
| 409 | `PLATFORM_ADMIN_EXISTS` | `This person is already a super admin` | |
| 201 | | | added. Someone removed earlier is brought back |

A super admin's own call ignores `X-Admin-Key`.

**201**

```json
{
  "status": "success",
  "data": {
    "userId": "3e8b1d5f-9c2a-4e7b-a6d4-1f5c8b2e9d73",
    "phone": "+919811111112",
    "fullName": "Ops One",
    "status": "ACTIVE",
    "addedBy": "9a4c7e2b-6d1f-4b8a-8c3e-5f2a9d7b1e46",
    "addedAt": "2026-11-07T10:20:00.512Z"
  }
}
```

Audited as `PLATFORM_ADMIN_ADDED`, with whether the key was used. Two adds at the same moment are served one
after the other.

### 15.4 DELETE /api/platform/admins/{userId}

Removes a super admin. A super admin may remove themselves while another remains.

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 403 | `PLATFORM_ADMIN_REQUIRED` | `Super admin access required` | not a super admin, or removed by another meanwhile |
| 404 | `PLATFORM_ADMIN_NOT_FOUND` | `No active super admin with that id` | `userId` is not an active super admin |
| 409 | `LAST_PLATFORM_ADMIN` | `The last super admin cannot be removed; add another one first` | |
| 200 | | | removed |

**200**

```json
{ "status": "success", "message": "Super admin removed" }
```

Two removals at the same moment are served one after the other, so the list never empties. Audited as
`PLATFORM_ADMIN_REMOVED`.

### 15.5 GET /api/platform/facilities

Every facility, by name, with how many admins, doctors and front desk staff it has now (removed roles are not
counted).

**Request**

| In | Name | Type | Required | Notes |
| --- | --- | --- | --- | --- |
| query | `status` | `ACTIVE` or `INACTIVE` | no | only facilities in this status |

**Responses**

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `Parameter 'status' must be a valid Status.` | `status` is not `ACTIVE` or `INACTIVE` |
| 403 | `PLATFORM_ADMIN_REQUIRED` | `Super admin access required` | not a super admin |
| 200 | | | the list |

**200**

```json
{
  "status": "success",
  "data": [
    { "facilityId": "5b1e7c2a-9d34-4f6b-8a21-3c7d9e0f1a22", "name": "Sunrise Hospital", "type": "HOSPITAL",
      "address": "MG Road", "phone": "0801234567", "status": "ACTIVE",
      "staff": { "admins": 1, "doctors": 2, "frontDesk": 1 } }
  ]
}
```

### 15.6 POST /api/platform/facilities

Creates a facility together with its first admin, as `POST /api/facilities` does with the admin key, but in
the super admin's name.

**Request body**

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `name` | string | yes | at most 150 characters |
| `type` | `HOSPITAL` or `CLINIC` | yes | |
| `address` | string | no | at most 255 characters |
| `phone` | string | no | at most 15 characters |
| `adminPhone` | string | yes | E.164: the first admin's login phone |
| `adminName` | string | yes | at most 100 characters |
| `adminIsDoctor` | boolean | no | `true` also makes the admin a doctor there, for a clinic run by its doctor |

```json
{
  "name": "Console Clinic", "type": "CLINIC", "address": "Old Town", "phone": "0801112222",
  "adminPhone": "+919822222222", "adminName": "Dr Kiran Rao", "adminIsDoctor": true
}
```

**Responses**

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `Request validation failed: ...` | a field breaks the rules above |
| 403 | `PLATFORM_ADMIN_REQUIRED` | `Super admin access required` | not a super admin |
| 201 | | | created |

**201**

```json
{
  "status": "success",
  "data": { "facilityId": "1d6f3a8c-2e9b-4c5a-b7d1-8e4f2a6c9b30", "name": "Console Clinic", "type": "CLINIC",
            "address": "Old Town", "phone": "0801112222", "status": "ACTIVE",
            "staff": { "admins": 1, "doctors": 1, "frontDesk": 0 } }
}
```

### 15.7 PATCH /api/platform/facilities/{facilityId}

Renames a facility, changes its address or phone, or suspends or restores it.

**Request body:** any of these, at least one.

| Field | Type | Rules |
| --- | --- | --- |
| `name` | string | 1 to 150 characters, not only spaces |
| `address` | string | at most 255 characters; `""` clears it |
| `phone` | string | at most 15 characters; `""` clears it |
| `status` | `ACTIVE` or `INACTIVE` | `INACTIVE` suspends the facility: every role there stops at once |

```json
{ "name": "Console Care Clinic", "address": "New Town" }
```

```json
{ "status": "INACTIVE" }
```

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `Request validation failed: ...` | `name` is `""` or too long, `address` or `phone` too long |
| 400 | — | `The request payload is malformed or contains invalid JSON. ...` | `status` is not `ACTIVE` or `INACTIVE` |
| 403 | `PLATFORM_ADMIN_REQUIRED` | `Super admin access required` | not a super admin |
| 400 | `EMPTY_UPDATE` | `Send at least one field to change` | the body has none of the four fields |
| 400 | `VALIDATION_ERROR` | `name must not be blank` | `name` is only spaces |
| 404 | `FACILITY_NOT_FOUND` | `Facility not found` | |
| 200 | | | changed, or already as asked |

**200**: the facility, as in [15.5](#155-get-apiplatformfacilities).

```json
{
  "status": "success",
  "data": { "facilityId": "1d6f3a8c-2e9b-4c5a-b7d1-8e4f2a6c9b30", "name": "Console Care Clinic", "type": "CLINIC",
            "address": "New Town", "phone": "0801112222", "status": "ACTIVE",
            "staff": { "admins": 1, "doctors": 1, "frontDesk": 0 } }
}
```

A change of details is audited as `FACILITY_UPDATED`, a change of status as `FACILITY_STATUS_CHANGED`.
Sending the values a facility already has changes and audits nothing.

### 15.8 GET /api/platform/facilities/{facilityId}/staff

The facility's staff profiles by name, removed roles included (`status: INACTIVE`).

**Responses**

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 403 | `PLATFORM_ADMIN_REQUIRED` | `Super admin access required` | not a super admin |
| 404 | `FACILITY_NOT_FOUND` | `Facility not found` | |
| 200 | | | the list |

**200**: a list of staff profiles, the same shape as [15.9](#159-post-apiplatformfacilitiesfacilityidstaff)'s
response.

### 15.9 POST /api/platform/facilities/{facilityId}/staff

Adds an admin, a doctor or a front desk member to any facility, by the phone they log in with. The same body
as the facility admin's `POST /api/facilities/{facilityId}/staff`, any `staffType` allowed.

**Request body**

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `staffType` | `DOCTOR`, `FACILITY_ADMIN`, `FRONT_DESK` | yes | |
| `phone` | string | yes | E.164 |
| `fullName` | string | yes | at most 100 characters |
| `department` | department code | no | doctors only |
| `specialty` | string | no | at most 100 |
| `registrationNo` | string | no | at most 50 |
| `qualification` | string | no | at most 255 |
| `experienceYears` | integer | no | 0 to 80 |
| `consultationFee` | decimal, in **rupees** | no | 0 or more, 2 decimals |
| `roomNumber` | string | no | at most 50 |
| `email` | string | no | an email, at most 255 |
| `languages` | string | no | at most 500 |
| `slotDurationMinutes` | integer | no | 1 to 240 |
| `vitalsTemplate` | string | no | a JSON array, at most 10,000 characters |

```json
{
  "staffType": "FRONT_DESK", "phone": "+919833333333", "fullName": "Meena Desk"
}
```

```json
{
  "staffType": "DOCTOR", "phone": "+919844444444", "fullName": "Dr Riya Nair", "department": "CARDIOLOGY",
  "specialty": "Interventional cardiology", "consultationFee": 600, "roomNumber": "12", "slotDurationMinutes": 15
}
```

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `Request validation failed: ...` | a field breaks the rules above |
| 403 | `PLATFORM_ADMIN_REQUIRED` | `Super admin access required` | not a super admin |
| 404 | `FACILITY_NOT_FOUND` | `Facility not found` | |
| 400 | `INVALID_VITALS_TEMPLATE` | `vitalsTemplate must be a JSON array` | |
| 409 | `STAFF_PROFILE_EXISTS` | `This person already has that role at this facility` | |
| 201 | | | added. Someone removed earlier from the same role there is brought back, keeping their details unless new ones are sent |

**201**

```json
{
  "status": "success",
  "data": {
    "staffId": "a4e8c2f6-3b1d-4a7e-9c5b-8d2e6f1a3c57",
    "userId": "b7c1d9e3-4a6f-4d2b-8e5c-9f3a1d7b6e28",
    "facilityId": "5b1e7c2a-9d34-4f6b-8a21-3c7d9e0f1a22",
    "staffType": "DOCTOR",
    "fullName": "Dr Riya Nair",
    "specialty": "Interventional cardiology",
    "registrationNo": null,
    "qualification": null,
    "experienceYears": null,
    "consultationFee": 600,
    "roomNumber": "12",
    "phone": "+919844444444",
    "email": null,
    "languages": null,
    "slotDurationMinutes": 15,
    "vitalsTemplate": null,
    "status": "ACTIVE",
    "currentStatus": "OFFLINE",
    "department": "CARDIOLOGY"
  }
}
```

The account's `role` follows the jobs it holds, as with any enrolment.

### 15.10 PATCH /api/platform/facilities/{facilityId}/staff/{staffId}

Edits a staff profile at any facility. Send only the fields to change. The same body as
`PATCH /api/staff/profiles/{staffId}`:

| Field | Rules |
| --- | --- |
| `fullName` | at most 100, not only spaces |
| `specialty`, `registrationNo`, `qualification`, `roomNumber`, `email`, `languages`, `experienceYears`, `consultationFee`, `slotDurationMinutes`, `vitalsTemplate`, `department` | as in [15.9](#159-post-apiplatformfacilitiesfacilityidstaff) |
| `phone` | at most 15 characters: the contact phone on the profile, not the login phone |
| `digitalSignature` | at most 200,000 characters |

```json
{ "roomNumber": "14", "consultationFee": 700, "department": "GENERAL_MEDICINE" }
```

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `Request validation failed: ...` | a field breaks the rules |
| 403 | `PLATFORM_ADMIN_REQUIRED` | `Super admin access required` | not a super admin |
| 404 | `STAFF_PROFILE_NOT_FOUND` | `Staff profile not found in this facility` | the profile is removed, or not at this facility |
| 400 | `INVALID_VITALS_TEMPLATE` | `vitalsTemplate must be a JSON array` | |
| 200 | | | changed: the profile, as in [15.9](#159-post-apiplatformfacilitiesfacilityidstaff) |

### 15.11 DELETE /api/platform/facilities/{facilityId}/staff/{staffId}

Removes a role and keeps its history, exactly as the facility admin's removal: a doctor's upcoming visits are
cancelled. A super admin may remove a facility's last admin and appoint a new one with
[15.9](#159-post-apiplatformfacilitiesfacilityidstaff).

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 403 | `PLATFORM_ADMIN_REQUIRED` | `Super admin access required` | not a super admin |
| 404 | `FACILITY_NOT_FOUND` | `Facility not found` | |
| 404 | `STAFF_PROFILE_NOT_FOUND` | `Staff profile not found in this facility` | already removed, or not at this facility |
| 409 | `CANNOT_DEACTIVATE_SELF` | `An admin cannot remove their own admin access` | a super admin who is also this facility's admin removing their own admin role |
| 409 | `VISIT_IN_PROGRESS` | `This doctor has a consultation in progress today; complete or cancel it before removing them` | |
| 200 | | | removed |

**200**

```json
{ "status": "success", "message": "Staff member removed" }
```

### 15.12 GET /api/platform/audit

The audit log, newest first.

**Request**

| In | Name | Type | Required | Notes |
| --- | --- | --- | --- | --- |
| query | `facilityId` | UUID | no | actions at the facility, on the facility itself and on its staff profiles, older rows included |
| query | `userId` | UUID | no | who acted |
| query | `entityId` | UUID | no | the record acted on |
| query | `action` | audit action | no | one action name, such as `STAFF_DEACTIVATED` |
| query | `from`, `to` | date | no | both included |
| query | `page` | integer | no | **0-based**, default 0 |
| query | `size` | integer | no | 1 to 200, default 50 |

```
GET /api/platform/audit?facilityId=1d6f3a8c-2e9b-4c5a-b7d1-8e4f2a6c9b30&from=2026-11-01&to=2026-11-07&page=0&size=50
```

**Responses**, checked in this order

| Status | `message` | `error` | When |
| --- | --- | --- | --- |
| 400 | — | `Parameter 'action' must be a valid Action.` | `action` is not an audit action name (the same text for a bad id, date or number) |
| 403 | `PLATFORM_ADMIN_REQUIRED` | `Super admin access required` | not a super admin |
| 400 | `INVALID_PAGE` | `page must be 0 or more` | |
| 400 | `INVALID_PAGE_SIZE` | `size must be between 1 and 200` | |
| 400 | `INVALID_RANGE` | `from must not be after to` | |
| 200 | | | the page |

**200**

```json
{
  "status": "success",
  "data": {
    "entries": [
      {
        "auditId": "0f6a2d9c-3b8e-4a1f-9c5d-7e2b4a8f1c63",
        "at": "2026-11-07T10:24:51.778Z",
        "action": "FACILITY_UPDATED",
        "entityType": "facilities",
        "entityId": "1d6f3a8c-2e9b-4c5a-b7d1-8e4f2a6c9b30",
        "facilityId": "1d6f3a8c-2e9b-4c5a-b7d1-8e4f2a6c9b30",
        "actor": { "userId": "9a4c7e2b-6d1f-4b8a-8c3e-5f2a9d7b1e46", "phone": "+919811111111", "fullName": "Ops Founder" },
        "ipAddress": "10.0.0.5",
        "before": { "name": "Console Clinic", "address": "Old Town" },
        "after": { "name": "Console Care Clinic", "address": "New Town" },
        "detailsHidden": false
      },
      {
        "auditId": "6c3f9a1e-5d2b-4e8c-a7f4-2b9d6e1c8a57",
        "at": "2026-11-07T10:21:07.415Z",
        "action": "PAYMENT_RECORDED",
        "entityType": "appointments",
        "entityId": "e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80",
        "facilityId": "1d6f3a8c-2e9b-4c5a-b7d1-8e4f2a6c9b30",
        "actor": { "userId": "d1f7a3c9-5e2b-4b8d-9f6a-3c7e1b5d9a42", "phone": "+919800000011", "fullName": "Meena Desk" },
        "ipAddress": "10.0.0.7",
        "before": null,
        "after": null,
        "detailsHidden": true
      }
    ],
    "page": 0,
    "size": 50,
    "totalItems": 37,
    "totalPages": 1
  }
}
```

**What the super admin may see.** `before` and `after` are shown only for administrative actions:
`FACILITY_CREATED`, `FACILITY_STATUS_CHANGED`, `FACILITY_UPDATED`, `STAFF_PROFILE_CREATED`,
`STAFF_PROFILE_REACTIVATED`, `STAFF_PROFILE_UPDATED`, `STAFF_DEACTIVATED`, `STAFF_STATUS_CHANGED`,
`STAFF_AVAILABILITY_UPDATED`, `STAFF_OVERRIDE_CREATED`, `STAFF_OVERRIDE_DELETED`, `SLOT_BLOCK_CREATED`,
`SLOT_BLOCK_DELETED`, `USER_ROLE_CHANGED`, `PLATFORM_ADMIN_ADDED` and `PLATFORM_ADMIN_REMOVED`. For every
other action (consents, vitals, visits and tokens, payments, prescriptions, reports, history views) they are
`null` and `detailsHidden` is `true`: the super admin sees who did what, when and to which record, but not
its content. `actor` is `null` for actions the system took on its own.

---

## 16. Existing routes that changed for the front desk

Routes built before this release that now behave differently. Everything else about them is unchanged and
documented in `doctor-dashboard-api-contract.md`.

### Doctor's routes: one prescription per visit

Once the desk has uploaded a visit's paper prescription ([12.3](#123-post-deskvisitsvisitidprescription)), the
doctor cannot write a second one for the same visit:

| Route | Status | `message` | `error` |
| --- | --- | --- | --- |
| `POST /api/doctor/consultations/{consultationId}/medicines` | 409 | `PAPER_RX_UPLOADED` | `The desk already uploaded the paper prescription for this visit` |
| `POST /api/doctor/consultations/{consultationId}/offline-rx` | 409 | `PAPER_RX_UPLOADED` | `The desk already uploaded the paper prescription for this visit` |
| `POST /api/doctor/consultations/{consultationId}/cancel` | 409 | `PAPER_RX_UPLOADED` | `The desk uploaded this visit's paper prescription; complete the consultation instead` |
| `POST /api/doctor/consultations/{consultationId}/complete` | 409 | `RX_CONFLICT` | `The desk uploaded the paper prescription for this visit; remove the typed medicines` |

`RX_CONFLICT` comes only when medicines were typed before the paper arrived. Completing with the paper and no
typed medicines works as usual and issues nothing more.

### Prescriptions shown to doctors and patients

- A prescription's `source` can now be `DESK_PAST` (old papers, [11.1](#111-post-deskvisitsvisitidpast-prescriptions))
  or `DESK_PAPER` (the visit's paper prescription, [12.3](#123-post-deskvisitsvisitidprescription)).
- A paper the desk replaced is `DELETED`: it is left out of the doctor's lists, the consultation history, the
  AI summary and the patient app, and is `404` when opened by id.

### Staff profiles: the doctor's department

`POST /api/facilities/{facilityId}/staff` and `PATCH /api/staff/profiles/{staffId}` take an optional
`department` (a code from [4.1](#41-get-apidepartments)); an unknown code is a `400` "malformed" error. Every
staff profile response, the public profile included, now has `department` (`null` when none is set).

### Login and the account's role

`POST /auth/verify` and `GET /user/me` return `role` as the account's main job: `DOCTOR`, `FACILITY_ADMIN`,
`FRONT_DESK` or `PATIENT`, the highest it holds now. A new `roles` list has every role held, highest first,
with `PATIENT` always last. The `user` object of `POST /auth/verify` for a front desk member:

```json
{ "userId": "d1f7a3c9-5e2b-4b8d-9f6a-3c7e1b5d9a42", "phone": "+919800000011", "fullName": "Meena Desk",
  "role": "FRONT_DESK", "roles": ["FRONT_DESK", "PATIENT"] }
```

The role says where to send someone after login. What they may do, and where, is decided by their staff
profiles: read `GET /api/facilities/mine` for the facility to act in.

### Queue events on the doctor's screen

Every queue event now carries `tokenNumber` and `bookingKind`:

```json
{ "appointmentId": "e2b7d9f1-6a3c-4d8e-b1f5-9c4a7e2d6b80", "newStatus": "CHECKED_IN",
  "patientName": "Anita Kumar", "scheduledTime": "09:00", "tokenNumber": 4,
  "bookingKind": "TOKEN_WALK_IN", "timestamp": "2026-11-07T04:16:25.501Z" }
```

For a token, `scheduledTime` is its sitting's start and `tokenNumber` its number in that sitting.

### Routes the desk screen uses, built earlier

These were built before this release and did not change; they are listed so the desk screen has them all
in one place.

| Route | What the desk does with it |
| --- | --- |
| `POST /api/vitals` | records the vitals for a visit today, with the visit's id as `appointmentId` |
| `GET /api/vitals/appointment/{appointmentId}` | reads back the vitals of one visit |
| `GET /api/staff/profiles/{staffId}/vitals-template` | the fields the doctor wants recorded |
| `PUT /api/staff/profiles/{staffId}/availability` | changes a doctor's weekly hours (front desk of the doctor's facility) |
| `POST /api/staff/profiles/{staffId}/overrides`, `GET` the same, `DELETE /api/staff/overrides/{overrideId}` | a day off, changed hours or extra hours on a date |

---

## 17. Error codes

Every code in this file, with its status and where it comes from.

| Code | Status | Routes |
| --- | --- | --- |
| `ACCESS_DENIED` | 403 | every desk route, [14.1](#141-get-apiappointmentsmine), [14.2](#142-a-relatives-prescriptions-patientid-on-apiprescriptions) |
| `ADMIN_KEY_REQUIRED` | 403 | [15.3](#153-post-apiplatformadmins) |
| `ATTESTED_CANNOT_SHARE_HISTORY` | 400 | [7.1](#71-post-deskpatientspatientidconsents) |
| `CANNOT_DEACTIVATE_SELF` | 409 | [15.11](#1511-delete-apiplatformfacilitiesfacilityidstaffstaffid) |
| `CONSENT_REQUIRED` | 403 | [8.1](#81-post-deskvisits) |
| `CONSENT_TYPE_NOT_ALLOWED` | 400 | [7.1](#71-post-deskpatientspatientidconsents) |
| `CONSULTATION_CANCELLED` | 400 | [12.2](#122-post-deskvisitsvisitidlab-reportsinvestigationid) |
| `CONSULTATION_IN_PROGRESS` | 409 | [8.6](#86-patch-deskvisitsvisitidcomplete) |
| `DOB_OR_AGE_REQUIRED` | 400 | [6.2](#62-post-deskpatients) |
| `DOCTOR_NOT_ACTIVE` | 409 | [8.1](#81-post-deskvisits), [8.3](#83-patch-deskvisitsvisitidcheck-in) |
| `EMPTY_UPDATE` | 400 | [15.7](#157-patch-apiplatformfacilitiesfacilityid) |
| `FACILITY_NOT_FOUND` | 404 | [15.7](#157-patch-apiplatformfacilitiesfacilityid) to [15.11](#1511-delete-apiplatformfacilitiesfacilityidstaffstaffid) |
| `FEE_REQUIRED` | 400 | [9.1](#91-patch-deskvisitsvisitidpayment) |
| `FREE_REASON_REQUIRED` | 400 | [9.1](#91-patch-deskvisitsvisitidpayment) |
| `INVALID_APPOINTMENT_STATUS` | 400 | [8.3](#83-patch-deskvisitsvisitidcheck-in) to [8.6](#86-patch-deskvisitsvisitidcomplete) |
| `INVALID_DATE` | 400 | [8.1](#81-post-deskvisits) |
| `INVALID_DOB` | 400 | [6.2](#62-post-deskpatients) |
| `INVALID_FILES` | 400 | every upload |
| `INVALID_FILE_TYPE` | 400 | every upload |
| `INVALID_METHOD` | 400 | [7.1](#71-post-deskpatientspatientidconsents) |
| `INVALID_PAGE` | 400 | [14.1](#141-get-apiappointmentsmine), [15.12](#1512-get-apiplatformaudit) |
| `INVALID_PAGE_SIZE` | 400 | [14.1](#141-get-apiappointmentsmine), [15.12](#1512-get-apiplatformaudit) |
| `INVALID_PHONE` | 400 | [6.1](#61-get-deskpatientsphone), [6.2](#62-post-deskpatients) |
| `INVALID_RANGE` | 400 | [8.2](#82-get-deskvisits), [13.1](#131-get-desktrail), [15.12](#1512-get-apiplatformaudit) |
| `INVALID_VITALS_TEMPLATE` | 400 | [15.9](#159-post-apiplatformfacilitiesfacilityidstaff), [15.10](#1510-patch-apiplatformfacilitiesfacilityidstaffstaffid) |
| `INVESTIGATION_NOT_FOUND` | 404 | [12.2](#122-post-deskvisitsvisitidlab-reportsinvestigationid) |
| `INVESTIGATION_WITHDRAWN` | 409 | [12.2](#122-post-deskvisitsvisitidlab-reportsinvestigationid) |
| `LAST_PLATFORM_ADMIN` | 409 | [15.4](#154-delete-apiplatformadminsuserid) |
| `MODE_REQUIRED` | 400 | [9.1](#91-patch-deskvisitsvisitidpayment) |
| `NOT_A_SITTING` | 400 | [8.1](#81-post-deskvisits) |
| `NOT_CHECKED_IN` | 400 | [12.3](#123-post-deskvisitsvisitidprescription) |
| `NOT_PAID` | 400 | [9.1](#91-patch-deskvisitsvisitidpayment) |
| `NOT_THE_VISIT_DAY` | 400 | [8.3](#83-patch-deskvisitsvisitidcheck-in) |
| `NOT_YET_THE_VISIT_DAY` | 400 | [8.4](#84-patch-deskvisitsvisitidno-show) |
| `OTP_LIMIT_REACHED` | 429 | [7.1](#71-post-deskpatientspatientidconsents) |
| `OTP_PHONE_MISMATCH` | 403 | [7.1](#71-post-deskpatientspatientidconsents) |
| `OTP_TOKEN_REQUIRED` | 400 | [7.1](#71-post-deskpatientspatientidconsents) |
| `OTP_TOO_OLD` | 400 | [7.1](#71-post-deskpatientspatientidconsents) |
| `OWN_PHONE` | 403 | [6.1](#61-get-deskpatientsphone), [6.2](#62-post-deskpatients), [7.1](#71-post-deskpatientspatientidconsents), [11.1](#111-post-deskvisitsvisitidpast-prescriptions), [12.2](#122-post-deskvisitsvisitidlab-reportsinvestigationid) to [12.4](#124-put-deskvisitsvisitidprescription) |
| `OWNER_ALREADY_REGISTERED` | 409 | [6.2](#62-post-deskpatients) |
| `PAPER_RX_EXISTS` | 409 | [12.3](#123-post-deskvisitsvisitidprescription) |
| `PAPER_RX_NOT_FOUND` | 404 | [12.4](#124-put-deskvisitsvisitidprescription) |
| `PAPER_RX_UPLOADED` | 409 | the doctor's routes in [16](#16-existing-routes-that-changed-for-the-front-desk) |
| `PATIENT_NOT_FOUND` | 404 | [7.1](#71-post-deskpatientspatientidconsents), [8.1](#81-post-deskvisits) |
| `PAYMENT_LOCKED` | 403 | [9.1](#91-patch-deskvisitsvisitidpayment) |
| `PLATFORM_ADMIN_EXISTS` | 409 | [15.3](#153-post-apiplatformadmins) |
| `PLATFORM_ADMIN_NOT_FOUND` | 404 | [15.4](#154-delete-apiplatformadminsuserid) |
| `PLATFORM_ADMIN_REQUIRED` | 403 | every `/api/platform` route except `/me` |
| `PRESCRIPTION_CONFIRMED` | 409 | [12.4](#124-put-deskvisitsvisitidprescription) |
| `PRESCRIPTION_EXISTS` | 409 | [12.3](#123-post-deskvisitsvisitidprescription) |
| `PRESCRIPTION_LOCKED` | 403 | [12.4](#124-put-deskvisitsvisitidprescription) |
| `PROFILE_INCOMPLETE` | 403 | [14.2](#142-a-relatives-prescriptions-patientid-on-apiprescriptions) |
| `REASON_REQUIRED` | 400 | [7.1](#71-post-deskpatientspatientidconsents) |
| `RX_CONFLICT` | 409 | the doctor's complete route in [16](#16-existing-routes-that-changed-for-the-front-desk) |
| `SEARCH_LIMIT_REACHED` | 429 | [6.1](#61-get-deskpatientsphone) |
| `STAFF_PROFILE_EXISTS` | 409 | [15.9](#159-post-apiplatformfacilitiesfacilityidstaff) |
| `STAFF_PROFILE_NOT_FOUND` | 404 | [15.10](#1510-patch-apiplatformfacilitiesfacilityidstaffstaffid), [15.11](#1511-delete-apiplatformfacilitiesfacilityidstaffstaffid) |
| `TOKEN_EXPIRED`, `TOKEN_INVALID` | 401 | [7.1](#71-post-deskpatientspatientidconsents): the patient's OTP token, not the caller's session |
| `UPLOAD_FAILED` | 502 | every upload |
| `VALIDATION_ERROR` | 400 | [15.7](#157-patch-apiplatformfacilitiesfacilityid), a name of only spaces |
| `VISIT_CLOSED` | 400 | [9.1](#91-patch-deskvisitsvisitidpayment), [11.1](#111-post-deskvisitsvisitidpast-prescriptions), [12.3](#123-post-deskvisitsvisitidprescription) |
| `VISIT_EXISTS` | 409 | [8.1](#81-post-deskvisits) |
| `VISIT_IN_PROGRESS` | 409 | [15.11](#1511-delete-apiplatformfacilitiesfacilityidstaffstaffid) |
| `VISIT_NOT_FOUND` | 404 | every route with `{visitId}` |
| `WALK_IN_NOT_TODAY` | 400 | [8.1](#81-post-deskvisits) |

### By status

| Status | Means | Retry? |
| --- | --- | --- |
| 200, 201 | done | |
| 400 | the request is wrong: fix it | no, not unchanged |
| 401 | the access token is bad (filter shape), or for [7.1](#71-post-deskpatientspatientidconsents) the patient's OTP is | refresh and retry; for 7.1, send a new OTP |
| 403 | not allowed: wrong role, wrong facility, own phone, locked after the day, no consent | no |
| 404 | the record does not exist | no |
| 409 | the record's state does not allow it now | after the state changes |
| 415 | wrong content type | no |
| 429 | a per-person limit was reached | after the hour has passed |
| 500 | a server bug | no |
| 502 | the file store failed | yes |

---

## 18. Enums

| Name | Values |
| --- | --- |
| Department | `GENERAL_MEDICINE`, `PAEDIATRICS`, `OBSTETRICS_GYNAECOLOGY`, `ORTHOPAEDICS`, `CARDIOLOGY`, `DERMATOLOGY`, `ENT`, `OPHTHALMOLOGY`, `PSYCHIATRY`, `NEUROLOGY`, `GENERAL_SURGERY`, `PULMONOLOGY`, `GASTROENTEROLOGY`, `NEPHROLOGY`, `UROLOGY`, `ENDOCRINOLOGY`, `ONCOLOGY`, `DENTAL` |
| Visit status | `SCHEDULED`, `CHECKED_IN`, `WAITING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `NO_SHOW` |
| Booking kind | `SLOT`, `TOKEN_WALK_IN`, `TOKEN_PHONE` |
| Payment status | `UNPAID`, `PAID`, `FREE`, `REFUNDED` |
| Payment mode | `CASH`, `UPI` |
| Free reason | `FOLLOW_UP`, `STAFF`, `OTHER` |
| Gender | `MALE`, `FEMALE`, `OTHER` |
| Relationship | `SELF`, `SPOUSE`, `CHILD`, `PARENT`, `OTHER` |
| Consent type (desk) | `HEALTH_DATA_POLICY`, `SHARE_HISTORY_WITH_DOCTORS` |
| Consent action | `GRANTED`, `REVOKED` |
| Consent method | `APP`, `DESK_OTP`, `DESK_ATTESTED` (the desk sends the last two) |
| Prescription status | `PENDING_CONFIRMATION`, `PROCESSING`, `ACTIVE`, `COMPLETED`, `ARCHIVED`, `DELETED`, `FAILED` |
| Prescription source | `DOCTOR_WRITTEN`, `DOCTOR_UPLOADED`, `DESK_PAST`, `DESK_PAPER`, `null` (the patient's own upload) |
| Test status (desk) | `ORDERED`, `RESULT_UPLOADED` (a withdrawn test is not shown) |
| Report uploader role | `PATIENT`, `DOCTOR`, `FRONT_DESK` |
| Trail kind | `TICKED_CONSENT`, `SELF_ISSUED_TOKEN` |
| Staff type | `DOCTOR`, `FACILITY_ADMIN`, `FRONT_DESK` |
| Staff profile status | `ACTIVE`, `ON_LEAVE`, `INACTIVE` (removed) |
| Doctor's current status | `AVAILABLE`, `IN_CONSULTATION`, `AWAY`, `OFF_TODAY`, `OFFLINE` |
| Account role | `DOCTOR`, `FACILITY_ADMIN`, `FRONT_DESK`, `PATIENT` (highest first) |
| Facility type | `HOSPITAL`, `CLINIC` |
| Facility status | `ACTIVE`, `INACTIVE` (suspended) |
| Super admin status | `ACTIVE`, `REMOVED` |

---

## 19. What the audit log records

Every desk write, and every phone search, is written to the audit log with the staff member and the
facility on the row.

| Action | Written by |
| --- | --- |
| `PATIENT_SEARCHED_AT_DESK` | [6.1](#61-get-deskpatientsphone), with the number searched and how many records it found |
| `PATIENT_REGISTERED_AT_DESK` | [6.2](#62-post-deskpatients), when a record is created |
| `CONSENT_GRANTED`, `CONSENT_REVOKED` | [7.1](#71-post-deskpatientspatientidconsents), with the method and reason |
| `TOKEN_ISSUED` | [8.1](#81-post-deskvisits), with `selfIssued: true` when a doctor issued a token for their own sitting |
| `APPOINTMENT_CHECKED_IN`, `APPOINTMENT_NO_SHOW`, `APPOINTMENT_CANCELLED`, `VISIT_COMPLETED_AT_DESK` | [8.3](#83-patch-deskvisitsvisitidcheck-in) to [8.6](#86-patch-deskvisitsvisitidcomplete), and [12.3](#123-post-deskvisitsvisitidprescription) when it completes the visit |
| `PAYMENT_RECORDED` | [9.1](#91-patch-deskvisitsvisitidpayment), with the fee box before and after |
| `PRESCRIPTION_UPLOADED` | [11.1](#111-post-deskvisitsvisitidpast-prescriptions), [12.3](#123-post-deskvisitsvisitidprescription), [12.4](#124-put-deskvisitsvisitidprescription) |
| `PRESCRIPTION_DELETED` | [12.4](#124-put-deskvisitsvisitidprescription), on the replaced paper, with the id of the new one |
| `LAB_REPORT_UPLOADED` | [12.2](#122-post-deskvisitsvisitidlab-reportsinvestigationid) |
| `PLATFORM_ADMIN_ADDED`, `PLATFORM_ADMIN_REMOVED` | [15.3](#153-post-apiplatformadmins), [15.4](#154-delete-apiplatformadminsuserid) |
| `FACILITY_CREATED`, `FACILITY_UPDATED`, `FACILITY_STATUS_CHANGED` | [15.6](#156-post-apiplatformfacilities), [15.7](#157-patch-apiplatformfacilitiesfacilityid) |
| `STAFF_PROFILE_CREATED`, `STAFF_PROFILE_REACTIVATED`, `STAFF_PROFILE_UPDATED`, `STAFF_DEACTIVATED`, `USER_ROLE_CHANGED` | [15.9](#159-post-apiplatformfacilitiesfacilityidstaff) to [15.11](#1511-delete-apiplatformfacilitiesfacilityidstaffstaffid), in the super admin's name |

The reads of the trail, the queue, the counts and the ordered tests are not audited.
