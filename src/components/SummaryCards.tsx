"use client";

import { Expense } from "@/lib/types";
import {
  formatCurrency,
  getTotalSpending,
  getMonthlySpending,
  getCategorySummaries,
} from "@/lib/utils";

interface Props {
  expenses: Expense[];
}

export default function SummaryCards({ expenses }: Props) {
  const total = getTotalSpending(expenses);
  const monthly = getMonthlySpending(expenses);
  const topCategory = getCategorySummaries(expenses)[0];
  const avgPerExpense = expenses.length > 0 ? total / expenses.length : 0;

  const cards = [
    {
      label: "Total Spending",
      value: formatCurrency(total),
      sub: `${expenses.length} expense${expenses.length !== 1 ? "s" : ""}`,
      color: "bg-indigo-50 text-indigo-700",
      iconBg: "bg-indigo-100",
    },
    {
      label: "This Month",
      value: formatCurrency(monthly),
      sub: "Current month",
      color: "bg-emerald-50 text-emerald-700",
      iconBg: "bg-emerald-100",
    },
    {
      label: "Top Category",
      value: topCategory ? topCategory.category : "N/A",
      sub: topCategory ? formatCurrency(topCategory.total) : "No data",
      color: "bg-amber-50 text-amber-700",
      iconBg: "bg-amber-100",
    },
    {
      label: "Avg per Expense",
      value: formatCurrency(avgPerExpense),
      sub: "Average amount",
      color: "bg-purple-50 text-purple-700",
      iconBg: "bg-purple-100",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-5"
        >
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{card.label}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{card.value}</p>
          <p className="mt-1 text-xs text-gray-500">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
