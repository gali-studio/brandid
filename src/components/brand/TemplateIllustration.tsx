import { cn } from "@/lib/utils";

interface Props {
  /** Identifiant du modèle dans src/data/templates.ts. */
  id: string;
  sizes: string;
  /** À charger tout de suite si l'image est visible à l'ouverture. */
  eager?: boolean;
  className?: string;
}

/** Illustration d'un modèle. Décorative : le nom du modèle est toujours écrit à côté. */
const TemplateIllustration = ({ id, sizes, eager, className }: Props) => (
  <img
    src={`/images/modeles/${id}.webp`}
    srcSet={`/images/modeles/${id}-576.webp 576w, /images/modeles/${id}.webp 1152w`}
    sizes={sizes}
    width={1152}
    height={864}
    alt=""
    loading={eager ? "eager" : "lazy"}
    decoding="async"
    className={cn("aspect-[4/3] w-full bg-inset object-cover", className)}
  />
);

export default TemplateIllustration;
