import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 text-gray-900 dark:text-gray-100">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <span
          className="font-mono text-6xl"
          role="img"
          aria-label="Not Found icon"
        >
          404
        </span>

        <h2 className="font-mono text-2xl font-bold text-center sm:text-left">
          Page Not Found
        </h2>

        <p className="font-mono text-lg leading-relaxed text-gray-700 dark:text-gray-300 max-w-prose text-center sm:text-left">
          Oops! The page you are looking for does not exist. It might have been
          moved or deleted.
        </p>

        <Link href="/">Go to Home</Link>
      </main>

      <footer className="row-start-3 flex items-center justify-center text-sm text-gray-500 dark:text-gray-400">
        <p>
          &copy; {new Date().getFullYear()} Terra Next. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
