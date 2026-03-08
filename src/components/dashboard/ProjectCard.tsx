import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import ScoreBar from "@/components/shared/ScoreBar";
import StatusBadge, { type Status } from "@/components/shared/StatusBadge";
import { MoreHorizontal, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface Project {
  id: string;
  name: string;
  slug: string;
  status: Status;
  score: number;
  updatedAt: string;
  color: string;
}

interface ProjectCardProps {
  project: Project;
}

const ProjectCard = ({ project }: ProjectCardProps) => {
  return (
    <Link to={`/brand/${project.slug}`}>
      <Card className="group cursor-pointer border-border bg-card transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 animate-slideUp">
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold font-display"
                style={{ backgroundColor: project.color + "22", color: project.color }}
              >
                {project.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-display font-semibold text-foreground group-hover:text-primary transition-colors">
                  {project.name}
                </h3>
                <p className="text-xs text-muted-foreground">{project.updatedAt}</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-4">
            <ScoreBar score={project.score} size="sm" />
          </div>

          <div className="mt-3 flex items-center justify-between">
            <StatusBadge status={project.status} />
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default ProjectCard;
