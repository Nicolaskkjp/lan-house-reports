import './globals.css';
import { Providers } from './providers';
import NavBar from '@/components/NavBar';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-br">
      <body>
        <Providers>
          <NavBar />
          <main className="container page">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
