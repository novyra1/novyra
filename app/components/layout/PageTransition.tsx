export default function PageTransition({ children }: { children: React.ReactNode }) {
  return <div className="transition-all duration-300 ease-out">{children}</div>;
}
