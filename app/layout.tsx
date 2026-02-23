import type { Metadata } from "next";
import { Theme } from "@radix-ui/themes";
import "@radix-ui/themes/styles.css";
import "./globals.css";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";

export const metadata: Metadata = {
  title: "Hopvine Open Mic",
  description: "Open mic night sign-ups at Hopvine pub",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ConvexClientProvider>
          <Theme appearance="dark" accentColor="jade">{children}</Theme>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
