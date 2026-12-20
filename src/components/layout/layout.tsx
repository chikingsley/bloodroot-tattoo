import type { ReactNode } from "react";

import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";

interface LayoutProps {
  readonly children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => (
  <div className="flex min-h-svh flex-col bg-background text-foreground">
    <Header />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);
