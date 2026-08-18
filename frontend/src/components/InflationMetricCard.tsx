import React from "react";
import { TrendingUp, TrendingDown, Minus, ArrowUpRight, ArrowDownRight } from "lucide-react";

interface MetricCardProps {
  title: string;
  period: string;
  value: number;
  description: string;
  icon?: string;
  highlight?: boolean;
}

export const InflationMetricCard: React.FC<MetricCardProps> = ({
  title,
  period,
  value,
  description,
  icon,
  highlight = false,
}) => {
  const isPositive = value > 0;
  const isZero = value === 0;

  // Formatage du taux
  const formattedValue = `${isPositive ? "+" : ""}${value.toFixed(2)} %`;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-6 border transition-all duration-200 hover:shadow-md ${
        highlight
          ? "bg-gradient-to-br from-emerald-900 to-slate-900 text-white border-emerald-700 shadow-emerald-900/10"
          : "bg-white border-slate-200 shadow-sm text-slate-900"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <span
          className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
            highlight
              ? "bg-emerald-800/80 text-emerald-200 border border-emerald-600/50"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {period}
        </span>
        {icon && <span className="text-2xl">{icon}</span>}
      </div>

      <div className="space-y-1 mb-4">
        <h3 className={`text-sm font-medium ${highlight ? "text-slate-300" : "text-slate-500"}`}>{title}</h3>
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-extrabold tracking-tight">{formattedValue}</span>
          <span
            className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-md ${
              isZero
                ? "bg-slate-100 text-slate-600"
                : isPositive
                ? value > 3
                  ? "bg-rose-100 text-rose-700"
                  : "bg-amber-100 text-amber-800"
                : "bg-emerald-100 text-emerald-700"
            }`}
          >
            {isPositive ? (
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
            ) : isZero ? (
              <Minus className="w-3.5 h-3.5 mr-0.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
            )}
            {isPositive ? "Hausse" : isZero ? "Stable" : "Baisse"}
          </span>
        </div>
      </div>

      <p className={`text-xs ${highlight ? "text-emerald-200/70" : "text-slate-400"}`}>{description}</p>
    </div>
  );
};
