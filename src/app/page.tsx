import { SlipperStage } from "@/components/slipper/SlipperStage";
import { SLIPPER_STAGE } from "@/data/slipper-stage";

export default function Home() {
  return (
    <section>
      <h1 className="sr-only">{SLIPPER_STAGE.title}</h1>
      <SlipperStage />
    </section>
  );
}
