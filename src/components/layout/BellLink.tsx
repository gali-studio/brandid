import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import Tip from "@/components/onboarding/Tip";
import { useUser } from "@/hooks/useUser";
import { useUnread } from "@/hooks/useUnread";

const BellLink = () => {
  const { user } = useUser();
  const unread = useUnread(user?.id);
  return (
    <Tip label="Notifications">
      <Link
        to="/notifications"
        data-tour="notifications"
        aria-label={unread > 0 ? `Notifications, ${unread} non lues` : "Notifications"}
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-inset hover:text-ink md:h-9 md:w-9"
      >
        <Bell size={18} aria-hidden />
        {unread > 0 && (
          <span aria-hidden className="absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-repere-ink px-1 text-xs font-semibold leading-none text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </Link>
    </Tip>
  );
};

export default BellLink;
