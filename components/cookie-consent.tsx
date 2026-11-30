"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

// Consentimento de cookies conforme a LGPD (Lei 13.709/2018, art. 7º, I e art. 8º):
// cookies não essenciais (análise) só são carregados após aceite explícito.
const STORAGE_KEY = "portify-cookie-consent";
type Consent = "accepted" | "rejected";

function readConsent(): Consent | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "accepted" || value === "rejected" ? value : null;
  } catch {
    // Navegador bloqueando armazenamento: trata como sem decisão (banner aparece, nada não essencial carrega)
    return null;
  }
}

function saveConsent(value: Consent) {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Sem armazenamento: a escolha vale só para esta página
  }
}

function AnalyticsScripts() {
  return (
    <>
      {/* Histats */}
      <img src="//sstatic1.histats.com/0.gif?5033768&101" alt="" style={{ border: 0 }} />
      <Script id="histats-tracking" strategy="afterInteractive">
        {`
          var _Hasync= _Hasync|| [];
          _Hasync.push(['Histats.start', '1,5033768,4,0,0,0,00010000']);
          _Hasync.push(['Histats.fasi', '1']);
          _Hasync.push(['Histats.track_hits', '']);
          (function() {
            var hs = document.createElement('script'); hs.type = 'text/javascript'; hs.async = true;
            hs.src = ('//s10.histats.com/js15_as.js');
            (document.getElementsByTagName('head')[0] || document.getElementsByTagName('body')[0]).appendChild(hs);
          })();
        `}
      </Script>
      {/* Google Analytics */}
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-9203W3HFCG" strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-9203W3HFCG');
        `}
      </Script>
    </>
  );
}

export function CookieConsent() {
  const { t } = useTranslation();
  const [consent, setConsent] = useState<Consent | null>(null);
  const [checked, setChecked] = useState(false);

  // Lê o consentimento só no cliente, evitando divergência de hidratação
  useEffect(() => {
    setConsent(readConsent());
    setChecked(true);
  }, []);

  function choose(value: Consent) {
    saveConsent(value);
    setConsent(value);
  }

  if (!checked) return null;

  return (
    <>
      {consent === "accepted" && <AnalyticsScripts />}

      {consent === null && (
        <div
          role="dialog"
          aria-live="polite"
          aria-label={t("CookieConsent.ariaLabel")}
          className="fixed inset-x-0 bottom-0 z-[60] border-t border-border bg-background/95 backdrop-blur-sm p-4 shadow-lg"
        >
          <div className="mx-auto flex max-w-5xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-muted-foreground">
              {t("CookieConsent.message")}{" "}
              <Link href="/politica-de-privacidade" className="text-primary underline underline-offset-4">
                {t("CookieConsent.policyLink")}
              </Link>
              .
            </p>
            <div className="flex shrink-0 gap-2">
              <Button variant="outline" onClick={() => choose("rejected")}>
                {t("CookieConsent.reject")}
              </Button>
              <Button onClick={() => choose("accepted")}>{t("CookieConsent.accept")}</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
