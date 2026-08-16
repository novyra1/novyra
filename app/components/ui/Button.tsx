export default function Button({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <button className={`rounded-md bg-black px-4 py-2 text-white ${className}`}>
      {children}
    </button>
  );
}
