import { cn } from '@/lib/utils';

export interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'spinner' | 'dots' | 'pulse';
  text?: string;
  fullscreen?: boolean;
  className?: string;
}

export function Loading({
  size = 'md',
  variant = 'spinner',
  text,
  fullscreen = false,
  className,
}: LoadingProps) {
  const sizeClasses: Record<string, string> = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  const dotSizeClasses: Record<string, string> = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };

  const content = (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      {variant === 'spinner' && (
        <svg className={cn('animate-spin text-primary-600 dark:text-primary-400', sizeClasses[size])} fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {variant === 'dots' && (
        <div className="flex gap-2">
          <div className={cn('rounded-full bg-primary-600 dark:bg-primary-400 animate-bounce', dotSizeClasses[size])} style={{ animationDelay: '0ms' }} />
          <div className={cn('rounded-full bg-primary-600 dark:bg-primary-400 animate-bounce', dotSizeClasses[size])} style={{ animationDelay: '150ms' }} />
          <div className={cn('rounded-full bg-primary-600 dark:bg-primary-400 animate-bounce', dotSizeClasses[size])} style={{ animationDelay: '300ms' }} />
        </div>
      )}
      {variant === 'pulse' && (
        <div className={cn('rounded-full bg-primary-600 dark:bg-primary-400 animate-ping', sizeClasses[size])} />
      )}
      {text && <p className="text-sm text-gray-600 dark:text-gray-300">{text}</p>}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-primary-900/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
}

export function SpinnerLoading({ size = 'md', text, className }: Omit<LoadingProps, 'variant' | 'fullscreen'>) {
  return <Loading size={size} variant="spinner" text={text} className={className} />;
}

export function DotsLoading({ size = 'md', text, className }: Omit<LoadingProps, 'variant' | 'fullscreen'>) {
  return <Loading size={size} variant="dots" text={text} className={className} />;
}

export function PulseLoading({ size = 'md', text, className }: Omit<LoadingProps, 'variant' | 'fullscreen'>) {
  return <Loading size={size} variant="pulse" text={text} className={className} />;
}

export function FullscreenLoading({ text }: { text?: string }) {
  return <Loading fullscreen variant="spinner" text={text} />;
}

export function SkeletonLoading({ className, width, height }: { className?: string; width?: string | number; height?: string | number }) {
  return (
    <div
      className={cn('animate-pulse bg-gray-200 dark:bg-primary-700 rounded', className)}
      style={{ width, height }}
    />
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('card p-5 space-y-4', className)}>
      <div className="animate-pulse space-y-3">
        <div className="h-4 bg-gray-200 dark:bg-primary-700 rounded w-1/3" />
        <div className="h-4 bg-gray-200 dark:bg-primary-700 rounded w-2/3" />
        <div className="h-4 bg-gray-200 dark:bg-primary-700 rounded w-1/2" />
      </div>
      <div className="animate-pulse grid grid-cols-3 gap-3">
        <div className="h-20 bg-gray-200 dark:bg-primary-700 rounded" />
        <div className="h-20 bg-gray-200 dark:bg-primary-700 rounded" />
        <div className="h-20 bg-gray-200 dark:bg-primary-700 rounded" />
      </div>
    </div>
  );
}

export default Loading;
