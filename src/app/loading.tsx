export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-gray-900 dark:text-gray-100 font-sans p-8">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>

        <p className="text-xl font-medium">Loading Terra Next API...</p>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          Fetching data and preparing the application.
        </p>
      </div>
    </div>
  );
}
