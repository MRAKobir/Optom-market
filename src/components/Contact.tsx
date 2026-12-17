"use client";

import { ArrowUpRight, Phone, Pin, Telegram } from "./Icons";
import { SectionHeading } from "./SectionHeading";
import { useShop } from "./ShopProvider";

export function Contact() {
  const { t } = useShop();
  // Placeholder destinations: replace with the real handle, number and map link.
  const rows = [
    { Icon: Telegram, label: t.contact.telegram, value: t.contact.telegramValue, action: t.contact.telegramAction, href: "https://t.me/" },
    { Icon: Phone, label: t.contact.phone, value: t.contact.phoneValue, action: t.contact.phoneAction, href: "tel:+998000000000" },
    { Icon: Pin, label: t.contact.location, value: t.contact.locationValue, action: t.contact.locationAction, href: "https://maps.google.com/?q=Tashkent" },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 sm:pb-32 lg:px-12 lg:pb-40">
      <SectionHeading id="contact-title" title={t.contact.title} lead={t.contact.lead} />
      <ul className="mt-12 border-b border-line">
        {rows.map(({ Icon, label, value, action, href }) => (
          <li key={label} className="border-t border-line">
            <a
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="group -mx-3 grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-[18px] px-3 py-6 transition-colors duration-500 hover:bg-white sm:gap-8 sm:py-8 lg:-mx-6 lg:px-6"
            >
              <span className="grid h-12 w-12 place-items-center rounded-full bg-cobalt-mist text-cobalt transition-colors duration-500 group-hover:bg-cobalt group-hover:text-white sm:h-14 sm:w-14">
                <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
              </span>
              <span className="min-w-0">
                <span className="block text-[0.85rem] text-muted">{label}</span>
                <span className="mt-1 block truncate font-display text-[1.15rem] font-light tracking-[-0.04em] sm:text-[1.9rem] lg:text-[2.4rem]">
                  {value}
                </span>
              </span>
              <span className="inline-flex items-center gap-2 text-[0.9rem] font-medium">
                <span className="hidden sm:inline">{action}</span>
                <span className="grid h-10 w-10 place-items-center rounded-full border border-line transition-all duration-500 ease-out-soft group-hover:border-graphite group-hover:bg-graphite group-hover:text-white">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
