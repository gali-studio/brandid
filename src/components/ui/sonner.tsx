import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="bottom-right"
      toastOptions={{
        unstyled: false,
        style: {
          background: "#FFFFFF",
          border: "0.5px solid rgba(0,0,0,0.08)",
          borderRadius: "16px",
          color: "#1A1A18",
          fontSize: "13px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
        },
        classNames: {
          success: "!border-l-[3px] !border-l-[#16a34a]",
          error: "!border-l-[3px] !border-l-[#dc2626]",
          description: "group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
