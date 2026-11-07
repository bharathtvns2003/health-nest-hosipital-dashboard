import type { Reducer, UnknownAction } from "redux";
import { call, put } from "redux-saga/effects";
import type { SagaIterator } from "redux-saga";
import { API_ERROR_MESSAGES } from "@/config/errors.config";

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

export type PayloadAction<P = void, T extends string = string> = {
  type: T;
  payload: P;
};

export type ActionCreator<P = void, T extends string = string> = ((
  ...args: [P] extends [void] ? [] : [payload: P]
) => PayloadAction<P, T>) & {
  type: T;
  match: (action: UnknownAction) => action is PayloadAction<P, T>;
};

/**
 * Action generator.
 *   const logout = createAction("auth/logout");
 *   const setFilter = createAction<string>("patients/setFilter");
 *   dispatch(setFilter("icu"));
 */
export function createAction<P = void, T extends string = string>(
  type: T,
): ActionCreator<P, T> {
  const creator = (payload?: P) => ({ type, payload });
  return Object.assign(creator, {
    type,
    match: (action: UnknownAction): action is PayloadAction<P, T> =>
      action.type === type,
  }) as ActionCreator<P, T>;
}

export type AsyncActions<Req = void, Res = unknown> = {
  request: ActionCreator<Req>;
  success: ActionCreator<Res>;
  /** Payload is the error code (see getErrorCode); hooks map it to a config message. */
  failure: ActionCreator<string>;
};

/**
 * Generates the request/success/failure trio for an async operation.
 *   const fetchPatients = createAsyncActions<void, Patient[]>("patients/fetch");
 *   dispatch(fetchPatients.request());
 */
export function createAsyncActions<Req = void, Res = unknown>(
  base: string,
): AsyncActions<Req, Res> {
  return {
    request: createAction<Req>(`${base}/request`),
    success: createAction<Res>(`${base}/success`),
    failure: createAction<string>(`${base}/failure`),
  };
}

/* ------------------------------------------------------------------ */
/* Reducers                                                            */
/* ------------------------------------------------------------------ */

type Handler<S> = {
  type: string;
  reduce: (state: S, payload: unknown) => S;
};

type On<S> = <P>(
  creator: ActionCreator<P>,
  reduce: (state: S, payload: P) => S,
) => Handler<S>;

/**
 * Reducer generator. Handlers return the next state (no mutation).
 *   const reducer = createReducer(initialState, (on) => [
 *     on(setFilter, (state, filter) => ({ ...state, filter })),
 *   ]);
 */
export function createReducer<S>(
  initialState: S,
  build: (on: On<S>) => Handler<S>[],
): Reducer<S> {
  const on: On<S> = (creator, reduce) => ({
    type: creator.type,
    reduce: reduce as Handler<S>["reduce"],
  });
  const handlers = new Map(build(on).map((h) => [h.type, h.reduce]));

  return (state = initialState, action) => {
    const handler = handlers.get(action.type);
    return handler ? handler(state, (action as PayloadAction<unknown>).payload) : state;
  };
}

export type AsyncStatus = "idle" | "loading" | "succeeded" | "failed";

export type AsyncState<T> = {
  data: T;
  status: AsyncStatus;
  error: string | null;
};

export function createAsyncState<T>(data: T): AsyncState<T> {
  return { data, status: "idle", error: null };
}

/** Equal by value (API payloads are plain JSON). */
export function isSameData(a: unknown, b: unknown): boolean {
  return a === b || JSON.stringify(a) === JSON.stringify(b);
}

/**
 * For polled data: only the first load goes to "loading". Later requests return
 * `slot` itself, so a poll in flight changes nothing on screen.
 */
export function toPollRequest<T>(slot: AsyncState<T>): AsyncState<T> {
  return slot.status === "idle" ? { ...slot, status: "loading", error: null } : slot;
}

/** For polled data: returns `slot` itself when the new data is the same, so nothing re-renders. */
export function toPollSuccess<T>(slot: AsyncState<T>, data: T): AsyncState<T> {
  return slot.status === "succeeded" && isSameData(slot.data, data) ? slot : { data, status: "succeeded", error: null };
}

/**
 * Reducer generator for the common "fetch some data" case: tracks
 * status/error and stores the success payload in `data`.
 *   const patientsReducer = createAsyncReducer(fetchPatients, [] as Patient[]);
 */
export function createAsyncReducer<Req, Res>(
  actions: AsyncActions<Req, Res>,
  initialData: Res,
): Reducer<AsyncState<Res>> {
  return createReducer(createAsyncState(initialData), (on) => [
    on(actions.request, (state) => ({ ...state, status: "loading", error: null })),
    on(actions.success, (state, data) => ({ ...state, status: "succeeded", data })),
    on(actions.failure, (state, error) => ({ ...state, status: "failed", error })),
  ]);
}

/* ------------------------------------------------------------------ */
/* Sagas                                                               */
/* ------------------------------------------------------------------ */

/**
 * Saga generator for API calls: runs `request` with the action payload,
 * then dispatches success with the result or failure with the error code.
 *   takeLatest(fetchPatients.request.type, createApiSaga(fetchPatients, () =>
 *     apiClient.get<Patient[]>(ENDPOINTS.patients)));
 */
export function createApiSaga<Req, Res>(
  actions: AsyncActions<Req, Res>,
  request: (payload: Req) => Promise<Res>,
) {
  return function* apiSaga(action: PayloadAction<Req>): SagaIterator {
    try {
      const data: Res = yield call(request, action.payload);
      yield put({ type: actions.success.type, payload: data });
    } catch (error) {
      yield put(actions.failure(getErrorCode(error)));
    }
  };
}

/**
 * The machine-readable code of a failure: the backend's code when it sent one
 * ("SLOT_HAS_BOOKING"), else "HTTP_<status>", "NETWORK", "TIMEOUT" or "UNKNOWN".
 */
export function getErrorCode(error: unknown): string {
  if (error && typeof error === "object" && "code" in error && typeof error.code === "string") {
    return error.code;
  }
  return "UNKNOWN";
}

/** The shared message for a code any call can hit (NETWORK, HTTP_503…), if there is one. */
function sharedErrorMessage(code: string): string | null {
  if (code.startsWith("HTTP_5")) return API_ERROR_MESSAGES.SERVER;
  const shared: Partial<Record<string, string>> = API_ERROR_MESSAGES;
  return shared[code] ?? null;
}

/**
 * Turns a stored error code into the message to show: the feature's own message for
 * that code, else the shared one (config/errors.config.ts), else the feature's default.
 * Raw backend text never reaches the UI.
 */
export function toErrorMessage(
  code: string | null,
  messages: { readonly default: string; readonly [code: string]: string },
): string | null {
  if (code === null) return null;
  return messages[code] ?? sharedErrorMessage(code) ?? messages.default;
}
