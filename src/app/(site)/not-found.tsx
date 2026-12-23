import Link from "next/link";
import { PageBand } from "@/components/PageBand";

export default function NotFound() {
  return (
    <PageBand>
      <div className="flex min-h-[50vh] flex-col justify-center">
        <h1 className="h-section">
          <span className="block">Sahifa topilmadi</span>
          <span className="block text-white/70" lang="ru">Страница не найдена</span>
        </h1>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-gilt">Bosh sahifa / Главная</Link>
          <Link href="/products" className="btn btn-line">Katalog / Каталог</Link>
        </div>
      </div>
    </PageBand>
  );
}
