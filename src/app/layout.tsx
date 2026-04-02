import type { Metadata } from 'next';
import '@/styles/globals.css';
import { Sidebar } from '@/components/ui/sidebar';

export const metadata: Metadata = {
  title: 'Dashboard SEO',
  description: 'Predictive SEO and Pricing Analytics',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt" className="h-full">
      <body className="h-full bg-gray-50 antialiased">
        <div className="flex h-full">
          <Sidebar />
          <main className="flex-1 overflow-y-auto p-6 lg:p-8 min-w-0">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
