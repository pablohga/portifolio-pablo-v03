import type { Metadata } from "next";
import { PrivacyPolicyContent } from "@/components/privacy-policy-content";

export const metadata: Metadata = {
  title: "Política de Privacidade | Portify",
  description: "Como o Portify coleta, usa e protege seus dados pessoais, conforme a LGPD.",
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyContent />;
}
