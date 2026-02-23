"use client";

import { Expense } from "@/lib/types";
import { getCategorySummaries, getMonthlySummaries, formatCurrency, CATEGORY_COLORS } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface Props {
  expenses: Expense[];
}

export default function Charts({ expenses }: Props) {
  const categorySummaries = getCategorySummaries(expenses);
  const monthlySummaries = getMonthlySummaries(expenses);

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <p className="text-gray-500 text-sm">Add some expenses to see charts and analytics.</p>
      </div>
    );
  }

  const pieData = categorySummaries.map((s) => ({
    name: s.category,
    value: Math.round(s.total * 100) / 100,
    color: CATEGORY_COLORS[s.category],
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Monthly Spending Bar Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Monthly Spending</h3>
        {monthlySummaries.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlySummaries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${v}`} />
              <Tooltip
                formatter={(value) => [formatCurrency(value as number), "Spending"]}
                contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb" }}
              />
              <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-400 text-sm text-center py-12">No monthly data yet</p>
        )}
      </div>

      {/* Category Pie Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Spending by Category</h3>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => formatCurrency(value as number)}
              contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb" }}
            />
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              formatter={(value) => <span className="text-xs text-gray-600">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Category Breakdown Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 lg:col-span-2">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Category Breakdown</h3>
        <div className="space-y-3">
          {categorySummaries.map((summary) => (
            <div key={summary.category} className="flex items-center gap-3">
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: CATEGORY_COLORS[summary.category] }}
              />
              <span className="text-sm text-gray-700 w-28">{summary.category}</span>
              <div className="flex-1 bg-gray-100 rounded-full h-2.5">
                <div
                  className="h-2.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${summary.percentage}%`,
                    backgroundColor: CATEGORY_COLORS[summary.category],
                  }}
                />
              </div>
              <span className="text-sm font-medium text-gray-900 w-24 text-right">
                {formatCurrency(summary.total)}
              </span>
              <span className="text-xs text-gray-500 w-12 text-right">
                {summary.percentage.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
