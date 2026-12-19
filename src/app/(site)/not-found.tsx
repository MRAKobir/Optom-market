import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[1400px] flex-col justify-center px-5 pt-[120px] pb-24 sm:px-8 lg:px-12">
      <p className="font-display text-[5rem] leading-none font-light tracking-[-0.06em] text-cobalt">404</p>
      <p className="mt-4 text-[1.2rem]">Sahifa topilmadi · Страница не найдена</p>
      <Link href="/" className="mt-8 inline-flex h-12 w-fit items-center rounded-full bg-graphite px-6 font-medium text-white">
        Bosh sahifa · Главная
      </Link>
    </div>
  );
}
