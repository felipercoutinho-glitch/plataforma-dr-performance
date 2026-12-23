import { Suspense } from "react";
import { GestaoFrame } from "./gestao-frame";

export default function GestaoLayout({ children }: LayoutProps<"/admin/gestao">) {
  return (
    <>
      <Suspense fallback={null}>
        <GestaoFrame />
      </Suspense>
      {children}
    </>
  );
}
