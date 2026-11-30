"use client";

import { useTranslation } from "react-i18next";

type Item = { label: string; text: string };

function ItemList({ items }: { items: Item[] }) {
  return (
    <ul className="list-disc pl-6 space-y-2">
      {items.map((item, i) => (
        <li key={i}>
          {item.label && <strong>{item.label} </strong>}
          {item.text}
        </li>
      ))}
    </ul>
  );
}

export function PrivacyPolicyContent() {
  const { t } = useTranslation();
  const s = (key: string) => t(`PrivacyPolicy.sections.${key}`);
  const items = (key: string) => t(`PrivacyPolicy.sections.${key}.items`, { returnObjects: true }) as Item[];

  return (
    <main className="container mx-auto max-w-3xl px-4 pt-32 pb-20 space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">{t("PrivacyPolicy.title")}</h1>
        <p className="text-sm text-muted-foreground">{t("PrivacyPolicy.updated")}</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{s("controller.title")}</h2>
        <p>{s("controller.body")}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{s("data.title")}</h2>
        <ItemList items={items("data")} />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{s("cookies.title")}</h2>
        <ItemList items={items("cookies")} />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{s("purposes.title")}</h2>
        <ItemList items={items("purposes")} />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{s("sharing.title")}</h2>
        <p>{s("sharing.body")}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{s("retention.title")}</h2>
        <p>{s("retention.body")}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{s("rights.title")}</h2>
        <p>{s("rights.body")}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{s("security.title")}</h2>
        <p>{s("security.body")}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{s("changes.title")}</h2>
        <p>{s("changes.body")}</p>
      </section>
    </main>
  );
}
