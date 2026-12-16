import Link from "next/link";
import { WifiOff, RefreshCw } from "lucide-react";

export const metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <main className="shell flex min-h-[calc(100svh-72px)] items-center justify-center py-14">
      <div className="card max-w-md p-8 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-mist text-forest">
          <WifiOff size={24} />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight">You are offline</h1>
        <p className="muted mt-3 text-sm leading-6">
          Office Buddy needs an internet connection to search Vadodara rides, confirm seats, and sync messages.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/" className="btn btn-primary">
            <RefreshCw size={16} />
            Try again
          </Link>
        </div>
      </div>
    </main>
  );
}
