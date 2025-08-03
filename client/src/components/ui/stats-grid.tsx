import { cn } from "@/lib/utils";

interface StatItem {
  value: string | number;
  label: string;
  color?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning';
}

interface StatsGridProps {
  stats: StatItem[];
  className?: string;
}

const colorClasses = {
  primary: 'text-blue-600',
  secondary: 'text-purple-600',
  accent: 'text-indigo-600',
  success: 'text-green-600',
  warning: 'text-yellow-600',
};

export function StatsGrid({ stats, className }: StatsGridProps) {
  const gridCols = stats.length === 2 ? 'grid-cols-2' : 
                   stats.length === 3 ? 'grid-cols-3' : 
                   stats.length === 4 ? 'grid-cols-4' : 'grid-cols-2';

  return (
    <div className={cn(`grid ${gridCols} gap-4`, className)}>
      {stats.map((stat, index) => (
        <div key={index} className="text-center">
          <div className={cn(
            "text-2xl font-bold",
            stat.color ? colorClasses[stat.color] : 'text-gray-900'
          )}>
            {stat.value}
          </div>
          <div className="text-sm text-gray-600">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}