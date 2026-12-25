import Link from 'next/link';
import { Search, Home, Layers } from 'lucide-react';
import Footer from '@/components/sections/Footer';

const button =
  'inline-flex items-center gap-2 px-6 py-3 font-medium rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.98]';
const inline =
  'text-[var(--brand)] hover:text-[var(--brand-dark)] underline transition-colors';

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh+200px)] bg-secondary/30 flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-24">
        <div className="max-w-lg mx-auto text-center">
          <div className="mb-8">
            <div className="mx-auto w-32 h-32 bg-muted rounded-full flex items-center justify-center mb-6 shadow-sm transition-transform duration-300 hover:scale-105 hover:rotate-[5deg]">
              <Search className="h-16 w-16 text-muted-foreground" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-3">
              404
            </h1>
            <h2 className="text-xl md:text-2xl font-semibold text-foreground mb-4">
              Challenge Not Found
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              The challenge you&apos;re looking for doesn&apos;t exist or may
              have been moved. Let&apos;s get you back on track!
            </p>
          </div>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <div>
                <Link
                  href="/challenges"
                  className={`${button} bg-[var(--brand)] text-white hover:bg-[var(--brand-dark)] shadow-md hover:shadow-lg`}
                >
                  <Layers className="h-4 w-4" />
                  Browse Challenges
                </Link>
              </div>
              <div>
                <Link
                  href="/"
                  className={`${button} bg-card text-card-foreground border border-border hover:bg-accent hover:text-accent-foreground shadow-sm hover:shadow-md`}
                >
                  <Home className="h-4 w-4" />
                  Back to Home
                </Link>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-6">
              Need help? Check out our{' '}
              <Link href="/challenges" className={inline}>
                full collection of challenges
              </Link>{' '}
              or start from the{' '}
              <Link href="/" className={inline}>
                homepage
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
