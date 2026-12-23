"use client";

import { Clock, Instagram, Phone, Pin, Telegram } from "./Icons";
import { useContacts, useShop } from "./ShopProvider";

const icons = { telegram: Telegram, phone: Phone, instagram: Instagram, location: Pin } as const;

/** Every channel the owner filled in. `location` is left out where the shop's
 *  address is already on the same page. */
export function ContactList({ location = true, hours }: { location?: boolean; hours?: string }) {
  const { t } = useShop();
  const { rows: all } = useContacts({ allPhones: true });
  const rows = location ? all : all.filter((r) => r.key !== "location");
  if (!rows.length) return <p className="rounded-photo border border-dashed border-line p-8 text-muted">{t.contact.empty}</p>;
  return (
    <ul className="border-t border-graphite/80">
      {rows.map(({ key, label, value, action, href }) => {
        const Icon = icons[(key.startsWith("phone") ? "phone" : key) as keyof typeof icons];
        const external = href?.startsWith("http");
        const cls = "group flex flex-wrap items-center gap-x-6 gap-y-3 py-6 sm:py-8";
        const inner = (
          <>
            <Icon className="h-6 w-6 shrink-0 text-cobalt" />
            <span className="min-w-0 flex-1">
              <span className="block text-[0.88rem] text-muted">{label}</span>
              <span className="mt-1 block font-display text-[1.3rem] leading-tight tracking-[-0.018em] break-words transition-colors duration-300 group-hover:text-cobalt sm:text-[1.7rem] lg:text-[2rem]">{value}</span>
            </span>
            {href && <span className="link-line hidden text-[0.95rem] text-cobalt sm:inline">{action}</span>}
          </>
        );
        return (
          <li key={key} className="border-b border-line">
            {href ? (
              <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className={cls}>{inner}</a>
            ) : (
              <div className={cls}>{inner}</div>
            )}
          </li>
        );
      })}
      {hours && (
        <li className="flex items-center gap-x-6 border-b border-line py-6 sm:py-8">
          <Clock className="h-6 w-6 shrink-0 text-cobalt" />
          <span>
            <span className="block text-[0.88rem] text-muted">{t.contact.hours}</span>
            <span className="mt-1 block font-display text-[1.3rem] leading-tight tracking-[-0.018em] whitespace-pre-line sm:text-[1.7rem] lg:text-[2rem]">{hours}</span>
          </span>
        </li>
      )}
    </ul>
  );
}

export function Contact() {
  const { t } = useShop();
  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-white">
      <div className="shell grid gap-10 py-20 sm:py-28 lg:grid-cols-12 lg:gap-10 lg:py-32">
        <div className="lg:col-span-4">
          <h2 id="contact-title" className="h-section">{t.contact.title}</h2>
          <p className="mt-5 max-w-[26rem] text-[1.05rem] leading-[1.65] text-muted">{t.contact.lead}</p>
        </div>
        <div className="lg:col-span-7 lg:col-start-6"><ContactList location={false} /></div>
      </div>
    </section>
  );
}
