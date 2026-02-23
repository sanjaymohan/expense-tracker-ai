"use client";

import { CATEGORIES, ExpenseFilters } from "@/lib/types";

interface Props {
  filters: ExpenseFilters;
  onChange: (filters: ExpenseFilters) => void;
  resultCount: number;
}

export default function ExpenseFilterBar({ filters, onChange, resultCount }: Props) {
  function update(partial: Partial<ExpenseFilters>) {
    onChange({ ...filters, ...partial });
  }

  function clearFilters() {
    onChange({ search: "", category: "All", dateFrom: "", dateTo: "" });
  }

  const hasFilters = filters.search || filters.category !== "All" || filters.dateFrom || filters.dateTo;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search expenses..."
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={filters.category}
          onChange={(e) => update({ category: e.target.value as ExpenseFilters["category"] })}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={filters.dateFrom}
          onChange={(e) => update({ dateFrom: e.target.value })}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          title="From date"
        />
        <input
          type="date"
          value={filters.dateTo}
          onChange={(e) => update({ dateTo: e.target.value })}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          title="To date"
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
        <span>{resultCount} expense{resultCount !== 1 ? "s" : ""} found</span>
        {hasFilters && (
          <button onClick={clearFilters} className="text-indigo-600 hover:text-indigo-800 font-medium">
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
