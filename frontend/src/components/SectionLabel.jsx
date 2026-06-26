export default function SectionLabel({ children, index }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      {index !== undefined && (
        <span className="line-mono-label !text-flame">[{String(index).padStart(2, "0")}]</span>
      )}
      <span className="line-mono-label">{children}</span>
      <div className="flex-1 h-px bg-white/10" />
    </div>
  );
}
