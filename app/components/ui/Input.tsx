export default function Input({ className = "" }: { className?: string }) {
  return <input className={`w-full rounded-md border border-gray-300 px-3 py-2 ${className}`} />;
}
