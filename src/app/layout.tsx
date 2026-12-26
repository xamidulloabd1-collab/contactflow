import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ContractFlow — Every agreement. Every version. Under control.',
  description: 'Contract lifecycle and document operations platform.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
