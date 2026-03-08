import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  return (
    <div className="flex min-h-screen">
      {/* Left - Form */}
      <div className="flex w-full flex-col justify-center px-8 lg:w-1/2 lg:px-16">
        <div className="mx-auto w-full max-w-sm animate-slideUp">
          <Link to="/" className="mb-8 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <span className="font-display text-sm font-bold text-primary-foreground">B</span>
            </div>
            <span className="font-display text-lg font-bold text-foreground">
              Brand<span className="text-primary">Id</span>
            </span>
          </Link>

          <h1 className="font-display text-2xl font-bold text-foreground">Bon retour 👋</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Connectez-vous pour accéder à vos projets
          </p>

          <form className="mt-8 space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="vous@entreprise.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Mot de passe</Label>
                <button className="text-xs text-primary hover:underline">Oublié ?</button>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPw ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" variant="premium" className="w-full">
              Se connecter
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Pas encore de compte ?{" "}
            <Link to="/register" className="text-primary hover:underline">
              Créer un compte
            </Link>
          </p>
        </div>
      </div>

      {/* Right - Visual */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-secondary/30 border-l border-border">
        <div className="text-center animate-fadeIn px-12">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
            <span className="font-display text-3xl font-bold text-primary">B</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-foreground">
            Gérez vos marques<br />en un seul endroit
          </h2>
          <p className="mt-3 text-sm text-muted-foreground max-w-xs mx-auto">
            Créez, partagez et maintenez l'identité visuelle de toutes vos marques avec BrandId.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
