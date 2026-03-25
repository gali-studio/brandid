import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const BackToBlog = () => (
  <Link
    to="/blog"
    className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary-container transition-colors mb-6"
  >
    <ArrowLeft className="w-4 h-4" />
    Retour au blog
  </Link>
);

export default BackToBlog;
