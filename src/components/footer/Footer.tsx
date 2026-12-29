import { SandTexture } from "@/components/footprints/SandTexture";
import { Logo } from "@/components/Logo";
import { NIGHT_COLORS } from "@/data/fireworks";
import { EXTERNAL } from "@/data/links";
import { FOOTER, NOTICE } from "@/data/site";
import { LastTurn } from "./LastTurn";

export function Footer() {
  return (
    <footer
      className="relative z-10 flex min-h-svh flex-col justify-between gap-12 overflow-clip pt-16 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-night dk:pt-20"
      style={{ background: NIGHT_COLORS.sand }}
    >
      <SandTexture />
      <LastTurn />
      <div className="relative px-(--gutter)">
        <div className="flex flex-col gap-6 dk:flex-row dk:items-end dk:justify-between">
          <div role="note" className="max-w-xl">
            <Logo className="h-9 w-auto text-brand dk:h-11" />
            <p className="mt-4 leading-relaxed font-medium">{NOTICE.text}</p>
          </div>
          <a
            href={NOTICE.link.href}
            {...EXTERNAL}
            className="flex min-h-12 shrink-0 items-center gap-2 self-start rounded-pill bg-night px-6 font-extrabold text-foam outline-night transition-transform duration-300 ease-out-expo active:scale-95 dk:self-end hover-mouse:hover:scale-105"
          >
            {NOTICE.link.label}
            <span aria-hidden>↗</span>
            <span className="sr-only"> {NOTICE.newTab}</span>
          </a>
        </div>
        <div className="mt-6 flex flex-wrap justify-between gap-x-8 gap-y-1 border-t-2 border-night/20 pt-4 text-sm font-semibold">
          <p>{FOOTER.credit}</p>
          <p>{FOOTER.rights}</p>
        </div>
      </div>
    </footer>
  );
}
