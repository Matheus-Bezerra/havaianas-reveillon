import { PREVIEW } from "@/data/preview";
import { WISHES } from "@/data/wishes";

export default function Home() {
  return (
    <section className="flex min-h-svh flex-col justify-center gap-8 px-(--gutter) py-20">
      <h1 className="max-w-[12ch] font-display text-display leading-display">{PREVIEW.title}</h1>
      <p className="text-lead">{PREVIEW.text}</p>
      <ul aria-label={PREVIEW.wishes} className="flex flex-wrap gap-3">
        {WISHES.map((wish) => (
          <li
            key={wish.id}
            className="rounded-pill px-6 py-3 font-semibold"
            style={{ backgroundColor: wish.color, color: wish.on }}
          >
            {wish.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
