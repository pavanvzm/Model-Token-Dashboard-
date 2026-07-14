import type { Metadata } from 'next';
import './styles/globals.css';

export const metadata: Metadata = {
  title: 'NexusGuard - Secure API Token Dashboard',
  description: 'Zero-knowledge API key management and token usage monitoring',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-background text-white font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
