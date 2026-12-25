import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export default function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="h-14 w-14 rounded-2xl bg-slate2 flex items-center justify-center text-subtle mb-4">
        {icon ?? <Inbox className="h-6 w-6" />}
      </div>
      <h3 className="font-display font-bold text-lg text-navy-deep mb-1">{title}</h3>
      {description && <p className="text-subtle text-sm max-w-sm">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
