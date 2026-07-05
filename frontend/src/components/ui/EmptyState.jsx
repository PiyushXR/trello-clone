const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-paper-300 px-6 py-14 text-center">
    {Icon && (
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-paper-100 text-ink-300">
        <Icon size={26} />
      </div>
    )}
    <div>
      <h3 className="font-display text-base font-semibold text-ink-700">{title}</h3>
      {description && <p className="mt-1 text-sm text-ink-400 max-w-sm">{description}</p>}
    </div>
    {action}
  </div>
);

export default EmptyState;
