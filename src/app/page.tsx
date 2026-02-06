import { getAllBookings } from "./actions";
import { HallManager } from "@/components/HallManager";

export const dynamic = 'force-dynamic';

export default async function Home() {
  const bookings = await getAllBookings();

  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-secondary/20 p-4 md:p-8">
      <div className="max-w-5xl mx-auto mb-8 text-center space-y-2 pt-8">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600 dark:from-blue-400 dark:to-primary animate-in fade-in slide-in-from-top-4 duration-700">
          Hallenzeiten Verwalten
        </h1>
        <p className="text-muted-foreground animate-in fade-in slide-in-from-top-4 duration-700 delay-100">
          Effiziente Verwaltung von Trainingszeiten und Hallenbelegung
        </p>
      </div>

      <HallManager initialBookings={bookings} />
    </main>
  );
}
