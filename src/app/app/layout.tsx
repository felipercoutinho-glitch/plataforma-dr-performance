import { DemoBanner } from "@/components/demo-banner";

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <>
      <DemoBanner />
      {children}
    </>
  );
}
