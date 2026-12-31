import CompanyTimeBoundary from "../components/CompanyTimeBoundary";
import { CorrectionHistory } from "../components/attendance/Corrections";
import MonthlyHistory from "../components/attendance/MonthlyHistory";

export default function EmployeeSelfHistoryPage(props) {
  return <CompanyTimeBoundary><EmployeeSelfHistoryPageContent {...props} /></CompanyTimeBoundary>;
}

function EmployeeSelfHistoryPageContent() {
  return <div className="space-y-4">
    <MonthlyHistory />
    <CorrectionHistory own />
  </div>;
}
