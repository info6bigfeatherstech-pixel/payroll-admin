import WorkspacePicker from "../components/WorkspacePicker";
import { useSearchParams } from "react-router-dom";
import { Building2 } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Departments from "./Departments";
import Designations from "./Designations";

export default function Organization() {
  const [params, setParams] = useSearchParams();
  const designations = params.get("tab") === "designations";

  function showDesignations(show) {
    const next = new URLSearchParams(params);
    if (show) next.set("tab", "designations");
    else next.delete("tab");
    setParams(next);
  }

  return <div className="space-y-4 text-[var(--color-text-primary)]">
    <PageHeader section="Workforce management" icon={Building2}
      title="Departments &amp; Designations"
      description="Manage departments, job titles and their active status." />
    <WorkspacePicker label="Organization" items={["Departments", "Designations"]} active={Number(designations)} onChange={index => showDesignations(index === 1)} />
    {designations ? <Designations /> : <Departments />}
  </div>;
}
