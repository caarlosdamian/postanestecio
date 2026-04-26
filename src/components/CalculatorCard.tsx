import { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { LucideIcon } from 'lucide-react';
import { RiskLevel } from '@/lib/index';
import { cn } from '@/lib/utils';

interface CalculatorCardProps {
  title: string;
  icon: LucideIcon;
  description?: string;
  children: ReactNode;
}

export function CalculatorCard({ title, icon: Icon, description, children }: CalculatorCardProps) {
  return (
    <Card className="rounded-xl shadow-md overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary to-accent text-primary-foreground pb-4">
        <div className="flex items-center gap-3">
          <Icon className="h-6 w-6" />
          <CardTitle className="text-xl font-semibold">{title}</CardTitle>
        </div>
        {description && (
          <CardDescription className="text-primary-foreground/90 mt-2">
            {description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="pt-6">
        {children}
      </CardContent>
    </Card>
  );
}

interface ResultBadgeProps {
  label: string;
  value: string | number;
  unit?: string;
  riskLevel?: RiskLevel;
  className?: string;
}

export function ResultBadge({ label, value, unit, riskLevel, className }: ResultBadgeProps) {
  const getBadgeColor = () => {
    if (!riskLevel) return 'bg-muted text-muted-foreground';
    
    switch (riskLevel) {
      case 'low':
        return 'bg-success-muted text-success-foreground';
      case 'medium':
        return 'bg-warning-muted text-warning-foreground';
      case 'high':
        return 'bg-destructive/15 text-destructive';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <span className="text-sm text-muted-foreground font-medium">{label}</span>
      <Badge className={cn('text-base font-mono font-semibold px-3 py-1.5 w-fit', getBadgeColor())}>
        {value}{unit && ` ${unit}`}
      </Badge>
    </div>
  );
}

interface InputFieldProps {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  unit?: string;
  min?: number;
  max?: number;
  placeholder?: string;
  type?: 'text' | 'number';
  className?: string;
}

export function InputField({
  label,
  value,
  onChange,
  unit,
  min,
  max,
  placeholder,
  type = 'number',
  className
}: InputFieldProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Label htmlFor={label} className="text-base font-medium">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={label}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          min={min}
          max={max}
          className="min-h-14 text-lg pr-16 font-mono"
        />
        {unit && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
            {unit}
          </span>
        )}
      </div>
      {(min !== undefined || max !== undefined) && (
        <span className="text-xs text-muted-foreground">
          {min !== undefined && max !== undefined
            ? `Rango: ${min} - ${max}`
            : min !== undefined
            ? `Mínimo: ${min}`
            : `Máximo: ${max}`}
        </span>
      )}
    </div>
  );
}

interface RangeBarProps {
  value: number;
  min: number;
  max: number;
  optimalMin?: number;
  optimalMax?: number;
  unit?: string;
  label?: string;
  className?: string;
}

export function RangeBar({
  value,
  min,
  max,
  optimalMin,
  optimalMax,
  unit,
  label,
  className
}: RangeBarProps) {
  const percentage = Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100);
  
  const isInOptimalRange = optimalMin !== undefined && optimalMax !== undefined
    ? value >= optimalMin && value <= optimalMax
    : true;

  const getBarColor = () => {
    if (!isInOptimalRange) return 'bg-warning';
    if (value < min || value > max) return 'bg-destructive';
    return 'bg-success';
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label && <span className="text-sm font-medium text-foreground">{label}</span>}
      <div className="relative h-8 bg-muted rounded-full overflow-hidden">
        <div
          className={cn('h-full transition-all duration-300', getBarColor())}
          style={{ width: `${percentage}%` }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-mono font-semibold text-foreground mix-blend-difference">
            {value}{unit && ` ${unit}`}
          </span>
        </div>
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{min}{unit}</span>
        {optimalMin !== undefined && optimalMax !== undefined && (
          <span className="text-success font-medium">
            Óptimo: {optimalMin}-{optimalMax}{unit}
          </span>
        )}
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}
