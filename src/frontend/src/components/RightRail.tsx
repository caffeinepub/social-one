export default function RightRail() {
  return (
    <aside className="w-72 flex-shrink-0">
      {/* Footer */}
      <p className="text-xs text-muted-foreground px-1 pb-4 pt-8">
        © {new Date().getFullYear()}.{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          Built with love using caffeine.ai
        </a>
      </p>
    </aside>
  );
}
