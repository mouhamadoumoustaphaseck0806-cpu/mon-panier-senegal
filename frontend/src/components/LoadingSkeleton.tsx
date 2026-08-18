import React from "react";

export const CardSkeleton: React.FC = () => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-pulse space-y-4">
    <div className="flex justify-between items-center">
      <div className="h-4 bg-slate-200 rounded w-1/3"></div>
      <div className="h-8 w-8 bg-slate-200 rounded-lg"></div>
    </div>
    <div className="h-8 bg-slate-200 rounded w-1/2"></div>
    <div className="h-4 bg-slate-100 rounded w-2/3"></div>
  </div>
);

export const ChartSkeleton: React.FC = () => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-pulse space-y-4">
    <div className="flex justify-between items-center mb-6">
      <div className="h-5 bg-slate-200 rounded w-1/4"></div>
      <div className="h-8 bg-slate-200 rounded w-1/6"></div>
    </div>
    <div className="h-64 bg-slate-100 rounded-xl flex items-end justify-between p-4 space-x-2">
      <div className="h-1/3 w-full bg-slate-200 rounded-t"></div>
      <div className="h-2/3 w-full bg-slate-200 rounded-t"></div>
      <div className="h-1/2 w-full bg-slate-200 rounded-t"></div>
      <div className="h-3/4 w-full bg-slate-200 rounded-t"></div>
      <div className="h-full w-full bg-slate-200 rounded-t"></div>
    </div>
  </div>
);

export const TableSkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 animate-pulse space-y-3">
    <div className="h-10 bg-slate-200 rounded-lg w-full mb-4"></div>
    {[...Array(5)].map((_, i) => (
      <div key={i} className="h-12 bg-slate-100 rounded-lg w-full"></div>
    ))}
  </div>
);
