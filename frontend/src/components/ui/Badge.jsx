const VARIANTS = {
  default: 'bg-ink-50 text-ink-500',
  amber: 'bg-amber-50 text-amber-600',
  coral: 'bg-coral-50 text-coral-500',
  sage: 'bg-sage-50 text-sage-500',
};

const Badge = ({ children, variant = 'default', className = '', style }) => (
  <span className={`badge ${VARIANTS[variant] || VARIANTS.default} ${className}`} style={style}>
    {children}
  </span>
);

export default Badge;
