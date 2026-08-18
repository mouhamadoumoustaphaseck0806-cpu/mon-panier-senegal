import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { CategorySummary } from "../types";

interface RegionalComparisonChartProps {
  categories: CategorySummary[];
  regionNom: string;
}

export const RegionalComparisonChart: React.FC<RegionalComparisonChartProps> = ({
  categories,
  regionNom,
}) => {
  if (!categories || categories.length === 0) {
    return (
      <div className="h-72 flex items-center justify-center text-slate-400 text-sm">
        Aucune donnée de catégorie disponible.
      </div>
    );
  }

  // Format data for comparison
  const chartData = categories.map((cat) => ({
    name: cat.nom,
    icone: cat.icone,
    Indice: cat.valeurIndice,
    Inflation12M: cat.var12M,
  }));

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 10, left: -20, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
          <XAxis
            dataKey="name"
            stroke="#64748B"
            fontSize={10}
            interval={0}
            angle={-25}
            textAnchor="end"
            tickLine={false}
          />
          <YAxis
            stroke="#94A3B8"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0F172A",
              borderRadius: "0.75rem",
              border: "1px solid #334155",
              color: "#FFF",
              fontSize: "12px",
            }}
            formatter={(val: any, name: any) => [
              name === "Indice" ? `${val} (Base 100)` : `+${val}% sur 1 an`,
              name === "Indice" ? `Indice ${regionNom}` : "Inflation 12M",
            ]}
          />
          <Legend
            verticalAlign="top"
            align="right"
            wrapperStyle={{ fontSize: "12px", paddingBottom: "10px" }}
          />
          <Bar
            dataKey="Indice"
            name={`Indice (${regionNom})`}
            fill="#00853F"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
