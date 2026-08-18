import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { TimelineDataPoint } from "../types";

interface PriceTrendChartProps {
  data: TimelineDataPoint[];
  regionNom: string;
  categoryNom?: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1.5">
        <p className="font-bold text-slate-300 border-b border-slate-800 pb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={`item-${index}`} className="flex items-center justify-between space-x-4">
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-slate-300">{entry.name}:</span>
            </div>
            <span className="font-mono font-bold text-emerald-400">{entry.value}</span>
          </div>
        ))}
        <p className="text-[10px] text-slate-400 pt-1">Base 100 = Année de référence</p>
      </div>
    );
  }
  return null;
};

export const PriceTrendChart: React.FC<PriceTrendChartProps> = ({
  data,
  regionNom,
  categoryNom = "Toutes catégories",
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-72 flex items-center justify-center text-slate-400 text-sm">
        Aucune donnée chronologique disponible.
      </div>
    );
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRegion" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00853F" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#00853F" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="colorNational" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ca8a04" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#ca8a04" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
          <XAxis
            dataKey="label"
            stroke="#94A3B8"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "#CBD5E1" }}
          />
          <YAxis
            stroke="#94A3B8"
            fontSize={11}
            domain={["dataMin - 2", "dataMax + 2"]}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={100} stroke="#94A3B8" strokeDasharray="4 4" label={{ value: "Base 100", position: "insideBottomLeft", fill: "#94A3B8", fontSize: 10 }} />
          <Area
            type="monotone"
            dataKey="valeurRegion"
            name={`Région (${regionNom})`}
            stroke="#00853F"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#colorRegion)"
          />
          <Area
            type="monotone"
            dataKey="valeurNational"
            name="Moyenne Nationale"
            stroke="#ca8a04"
            strokeWidth={2}
            strokeDasharray="4 4"
            fillOpacity={1}
            fill="url(#colorNational)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
