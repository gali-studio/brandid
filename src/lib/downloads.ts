import { createContext } from "react";

/** Faux chez le client en revue tant que la marque n'a pas de licence valide : il regarde et commente, sans télécharger. */
export const DownloadsContext = createContext(true);

export const LOCKED_DOWNLOAD = "Téléchargement disponible après activation de la licence.";
