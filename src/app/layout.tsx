import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cousin Group Attendance',
  description: 'Track daily video call attendance for the cousin group',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
