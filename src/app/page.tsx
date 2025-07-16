import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <Image
          className="dark:invert"
          src="/next.svg"
          alt="Terra Next API Logo"
          width={180}
          height={38}
          priority
        />

        <ol className="font-mono list-inside list-decimal text-sm/6 text-center sm:text-left">
          <li className="mb-2 tracking-[-.01em]">
            To get started with the API, visit the interactive documentation at{" "}
            <Link href="/api/docs" className="text-blue-500 hover:underline">
              <code className="bg-black/[.05] dark:bg-white/[.06] font-mono font-semibold px-1 py-0.5 rounded">
                /api/docs
              </code>
            </Link>
            .
          </li>
          <li className="mb-2 tracking-[-.01em]">
            Explore the project&apos;s source code and contribute on our{" "}
            <a
              href="https://github.com/obbylee/terra-next"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline"
            >
              GitHub repository
            </a>
            .
          </li>
          <li className="tracking-[-.01em]">
            To customize this landing page, edit{" "}
            <code className="bg-black/[.05] dark:bg-white/[.06] font-mono font-semibold px-1 py-0.5 rounded">
              src/app/page.tsx
            </code>{" "}
            and see your changes instantly.
          </li>
        </ol>
      </main>

      <footer className="row-start-3 flex items-center justify-center text-sm text-gray-500 dark:text-gray-400">
        <p>
          &copy; {new Date().getFullYear()} Terra Next. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
