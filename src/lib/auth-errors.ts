export const AUTH_ERRORS: Record<string, string> = {
  "Invalid login credentials": "Email ou mot de passe incorrect",
  "Email not confirmed": "Confirmez votre email avant de vous connecter",
  "User already registered": "Un compte existe déjà avec cet email",
  "JWT expired": "Session expirée, reconnectez-vous",
  "Password should be at least 6 characters": "Mot de passe trop court (8 caractères minimum)",
  "Email rate limit exceeded": "Trop de tentatives, attendez quelques minutes",
  "Auth session missing": "Session expirée, reconnectez-vous",
  "Signup requires a valid password": "Mot de passe invalide",
  "Unable to validate email address: invalid format": "Format d'email invalide",
  "User not found": "Aucun compte trouvé avec cet email",
  "New password should be different from the old password": "Le nouveau mot de passe doit être différent",
};

export const getAuthError = (error: { message: string } | null | undefined): string => {
  if (!error) return "";
  return AUTH_ERRORS[error.message] ?? "Une erreur est survenue, réessayez";
};
