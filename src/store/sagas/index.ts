import { all, fork } from "redux-saga/effects";
import { patientsSaga } from "./patients.saga";

export function* rootSaga() {
  yield all([fork(patientsSaga)]);
}
