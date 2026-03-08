import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const META_PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID as string | undefined;
const GTAG_ID = import.meta.env.VITE_GTAG_ID as string | undefined;
const GOOGLE_ADS_ID = import.meta.env.VITE_GOOGLE_ADS_ID as string | undefined;

function loadScript(src: string, id: string) {
  if (document.getElementById(id)) return;
  const s = document.createElement("script");
  s.id = id;
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function injectInlineScript(id: string, code: string) {
  if (document.getElementById(id)) return;
  const s = document.createElement("script");
  s.id = id;
  s.textContent = code;
  document.head.appendChild(s);
}

export function TrackingScripts() {
  const location = useLocation();

  // Init scripts once
  useEffect(() => {
    // Meta Pixel
    if (META_PIXEL_ID) {
      injectInlineScript(
        "meta-pixel",
        `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');`
      );
    }

    // Google Analytics / Ads
    if (GTAG_ID) {
      loadScript(`https://www.googletagmanager.com/gtag/js?id=${GTAG_ID}`, "gtag-script");
      injectInlineScript(
        "gtag-init",
        `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GTAG_ID}');${GOOGLE_ADS_ID ? `gtag('config','${GOOGLE_ADS_ID}');` : ""}`
      );
    }
  }, []);

  // Track page views on route change
  useEffect(() => {
    if (META_PIXEL_ID && (window as any).fbq) {
      (window as any).fbq("track", "PageView");
    }
    if (GTAG_ID && (window as any).gtag) {
      (window as any).gtag("event", "page_view", { page_path: location.pathname });
    }

    // Conversion on billing success
    if (location.pathname === "/billing/success") {
      if (META_PIXEL_ID && (window as any).fbq) {
        (window as any).fbq("track", "Purchase");
      }
      if (GOOGLE_ADS_ID && (window as any).gtag) {
        (window as any).gtag("event", "conversion", {
          send_to: GOOGLE_ADS_ID,
        });
      }
    }
  }, [location.pathname]);

  return null;
}
