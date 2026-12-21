"use client";

import { ArrowUpRight, Instagram, Phone, Pin, Telegram } from "./Icons";
import { SectionHeading } from "./SectionHeading";
import { useContacts, useShop } from "./ShopProvider";

const icons = { telegram: Telegram, phone: Phone, instagram: Instagram, location: Pin } as const;

export function ContactList() {
  const { t } = useShop();
  const { rows } = useContacts({ allPhones: true });
  if (!rows.length) return <p className="mt-12 rounded-[18px] border border-dashed border-line p-8 text-muted">{t.contact.empty}</p>;
  return (
    <ul className="mt-12 border-b border-line">
      {rows.map(({ key, label, value, action, href }) => {
        const Icon = icons[(key.startsWith("phone") ? "phone" : key) as keyof typeof icons];
        const external = href?.startsWith("http");
        const inner = (
          <>
            <span className="grid h-12 w-12 place-items-center rounded-full bg-cobalt-mist text-cobalt transition-colors duration-500 group-hover:bg-cobalt group-hover:text-white sm:h-14 sm:w-14">
              <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
            </span>
            <span className="min-w-0">
              <span className="block text-[0.85rem] text-muted">{label}</span>
              <span className="mt-1 block font-display text-[1.05rem] leading-snug font-light tracking-[-0.03em] break-words sm:text-[1.25rem] lg:text-[1.45rem]">{value}</span>
            </span>
            {href && (
              <span className="inline-flex items-center gap-2 text-[0.9rem] font-medium">
                <span className="hidden sm:inline">{action}</span>
                <span className="grid h-10 w-10 place-items-center rounded-full border border-line transition-all duration-500 ease-out-soft group-hover:border-graphite group-hover:bg-graphite group-hover:text-white">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </span>
            )}
          </>
        );
        const cls = "group -mx-3 grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-[18px] px-3 py-6 transition-colors duration-500 sm:gap-8 sm:py-8 lg:-mx-6 lg:px-6";
        return (
          <li key={key} className="border-t border-line">
            {href ? (
              <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className={`${cls} hover:bg-white`}>
                {inner}
              </a>
            ) : (
              <div className={cls}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function Contact() {
  const { t } = useShop();
  return (
    <section id="contact" aria-labelledby="contact-title" className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 sm:pb-32 lg:px-12 lg:pb-40">
      <SectionHeading id="contact-title" title={t.contact.title} lead={t.contact.lead} />
      <ContactList />
    </section>
  );
}
