import type { Metadata } from "next";
import FloatingChatbot from "@/components/FloatingChatbot";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Travel Package Recommendation Website",
  description: "Smart Bangladesh travel package recommendations with search, filters, chatbot, and booking inquiry."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <FloatingChatbot />
      </body>
    </html>
  );
}
