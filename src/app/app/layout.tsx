import { DemoBanner } from "@/components/demo-banner";
import { Glow } from "@/components/glow";

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <>
      <DemoBanner />
      <Glow />
      {children}
    </>
  );
}
