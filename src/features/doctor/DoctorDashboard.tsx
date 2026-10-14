import { DashboardTemplate } from "@/templates/DashboardTemplate";
import { PatientList } from "./PatientList";

export function DoctorDashboard() {
  return (
    <DashboardTemplate module="doctor" title="Doctor Dashboard">
      <PatientList />
    </DashboardTemplate>
  );
}
