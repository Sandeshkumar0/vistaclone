import { cn } from '../utils/cn';

const variantClasses = {
  primary: 'bg-slate-900 text-white hover:bg-slate-800 shadow-soft',
  secondary: 'bg-white text-slate-900 border border-line hover:border-slate-300',
  ghost: 'bg-transparent text-slate-700 hover:bg-slate-100',
};

const sizeClasses = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export default function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  return (
    <Component
      className={cn(
        'inline-flex items-center justify-center rounded-full font-medium transition-all duration-200 ease-out',
        'focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-paper',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
