import { EXTERNAL } from "@/data/links";
import { FOOTER, NOTICE } from "@/data/site";

export function Footer() {
  return (
    <footer className="flex flex-col gap-2 px-(--gutter) py-10 text-sm">
      <p>
        {NOTICE.text}{" "}
        <a href={NOTICE.link.href} {...EXTERNAL} className="font-semibold underline">
          {NOTICE.link.label}
          <span className="sr-only"> {NOTICE.newTab}</span>
        </a>
      </p>
      <p>{FOOTER.credit}</p>
      <p>{FOOTER.rights}</p>
    </footer>
  );
}
