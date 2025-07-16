"use client";

import React, { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 text-gray-900 dark:text-gray-100">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <h2 className="text-3xl font-bold text-red-600 dark:text-red-400 text-center sm:text-left">
          Something went wrong!
        </h2>

        <p className="text-lg leading-relaxed text-gray-700 dark:text-gray-300 max-w-prose text-center sm:text-left">
          {error.message ||
            "An unexpected error occurred while loading the page."}
          <br />
          Please try again. If the issue persists, contact support.
        </p>

        <button
          className="inline-flex items-center justify-center px-6 py-3 text-lg font-semibold text-white bg-blue-600 rounded-full shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 transition transform hover:scale-105 duration-300 ease-in-out"
          onClick={() => reset()}
        >
          Try again
        </button>
      </main>

      <footer className="row-start-3 flex items-center justify-center text-sm text-gray-500 dark:text-gray-400">
        <p>
          &copy; {new Date().getFullYear()} Terra Next. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
