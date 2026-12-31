import ProjectTeam from "../components/projects/ProjectTeam";
import { Link, useParams } from "react-router-dom";
import { FolderKanban } from "lucide-react";
import PageHeader from "../components/PageHeader";
import ProjectOverview, { ProjectResult } from "../components/projects/ProjectOverview";
import { useProjectQuery } from "../services/projectApi";
import { useWorkspace } from "../context/WorkspaceContext";

export default function ProjectDetails() {
  const { id } = useParams();
  const { timezone } = useWorkspace();
  const query = useProjectQuery(id, { refetchOnMountOrArgChange: true });
  return <div className="space-y-4 break-words text-sm text-[var(--color-text-primary)]">
    <Link className="font-semibold hover:underline" to="/projects">&larr; All projects</Link>
    <ProjectResult query={query}>
      {query.currentData && <>
        <PageHeader section="Projects" icon={FolderKanban} title={query.currentData.name} />
        <ProjectOverview project={query.currentData} timezone={timezone} />
        <ProjectTeam key={id} project={query.currentData} refreshing={query.isFetching} />
      </>}
    </ProjectResult>
  </div>;
}
