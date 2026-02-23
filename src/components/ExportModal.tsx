"use client";

import { useState, useMemo } from "react";
import { format } from "date-fns";
import { Expense, Category, CATEGORIES } from "@/lib/types";
import { CATEGORY_COLORS, formatCurrency, formatDate, exportAsCSV, exportAsJSON, exportAsPDF } from "@/lib/utils";

type ExportFormat = "csv" | "json" | "pdf";

interface Props {
  open: boolean;
  expenses: Expense[];
  onClose: () => void;
}

export default function ExportModal({ open, expenses, onClose }: Props) {
  const [formatType, setFormatType] = useState<ExportFormat>("csv");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<Set<Category>>(
    new Set(CATEGORIES)
  );
  const [filename, setFilename] = useState(
    `expenses-${format(new Date(), "yyyy-MM-dd")}`
  );
  const [exporting, setExporting] = useState(false);

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (dateFrom && e.date < dateFrom) return false;
      if (dateTo && e.date > dateTo) return false;
      if (!selectedCategories.has(e.category)) return false;
      return true;
    });
  }, [expenses, dateFrom, dateTo, selectedCategories]);

  const previewRows = filtered.slice(0, 10);
  const remaining = filtered.length - previewRows.length;

  function toggleCategory(cat: Category) {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        next.delete(cat);
      } else {
        next.add(cat);
      }
      return next;
    });
  }

  function selectAllCategories() {
    setSelectedCategories(new Set(CATEGORIES));
  }

  function selectNoCategories() {
    setSelectedCategories(new Set());
  }

  async function handleExport() {
    if (filtered.length === 0) return;
    setExporting(true);
    try {
      // Small delay so spinner renders
      await new Promise((r) => setTimeout(r, 100));
      if (formatType === "csv") {
        exportAsCSV(filtered, filename);
      } else if (formatType === "json") {
        exportAsJSON(filtered, filename);
      } else {
        await exportAsPDF(filtered, filename);
      }
    } finally {
      setExporting(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
          <h2 className="text-lg font-semibold text-gray-900">Export Data</h2>
          <p className="text-sm text-gray-500 mt-1">
            Choose format, filter data, and export
          </p>
        </div>

        <div className="px-6 py-4 space-y-5">
          {/* Format Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Format
            </label>
            <div className="inline-flex rounded-lg border border-gray-300 overflow-hidden">
              {(["csv", "json", "pdf"] as ExportFormat[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFormatType(f)}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${
                    formatType === f
                      ? "bg-indigo-600 text-white"
                      : "bg-white text-gray-700 hover:bg-gray-50"
                  } ${f !== "csv" ? "border-l border-gray-300" : ""}`}
                >
                  {f.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date Range
            </label>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-xs text-gray-500 mb-1">From</label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs text-gray-500 mb-1">To</label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Categories
              </label>
              <div className="flex gap-2">
                <button
                  onClick={selectAllCategories}
                  className="text-xs text-indigo-600 hover:text-indigo-800"
                >
                  Select All
                </button>
                <span className="text-xs text-gray-300">|</span>
                <button
                  onClick={selectNoCategories}
                  className="text-xs text-indigo-600 hover:text-indigo-800"
                >
                  None
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <label
                  key={cat}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm cursor-pointer transition-colors border ${
                    selectedCategories.has(cat)
                      ? "border-transparent text-white"
                      : "border-gray-300 bg-white text-gray-400"
                  }`}
                  style={
                    selectedCategories.has(cat)
                      ? { backgroundColor: CATEGORY_COLORS[cat] }
                      : undefined
                  }
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.has(cat)}
                    onChange={() => toggleCategory(cat)}
                    className="sr-only"
                  />
                  {cat}
                </label>
              ))}
            </div>
          </div>

          {/* Filename */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filename
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
              <span className="text-sm text-gray-500">.{formatType}</span>
            </div>
          </div>

          {/* Summary Bar */}
          <div className="flex items-center justify-between rounded-lg bg-indigo-50 px-4 py-2.5">
            <span className="text-sm font-medium text-indigo-900">
              {filtered.length} record{filtered.length !== 1 ? "s" : ""} will be
              exported
            </span>
            {filtered.length > 0 && (
              <span className="text-sm text-indigo-700">
                Total: {formatCurrency(filtered.reduce((s, e) => s + e.amount, 0))}
              </span>
            )}
          </div>

          {/* Preview Table */}
          {filtered.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preview
              </label>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto max-h-64">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="text-left px-3 py-2 font-medium text-gray-600">Date</th>
                        <th className="text-left px-3 py-2 font-medium text-gray-600">Category</th>
                        <th className="text-left px-3 py-2 font-medium text-gray-600">Description</th>
                        <th className="text-right px-3 py-2 font-medium text-gray-600">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {previewRows.map((e) => (
                        <tr key={e.id}>
                          <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{formatDate(e.date)}</td>
                          <td className="px-3 py-2">
                            <span
                              className="inline-block rounded-full px-2 py-0.5 text-xs text-white"
                              style={{ backgroundColor: CATEGORY_COLORS[e.category] }}
                            >
                              {e.category}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-gray-900 truncate max-w-[200px]">{e.description}</td>
                          <td className="px-3 py-2 text-right text-gray-900 whitespace-nowrap">{formatCurrency(e.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {remaining > 0 && (
                  <div className="bg-gray-50 px-3 py-2 text-center text-xs text-gray-500 border-t border-gray-200">
                    and {remaining} more record{remaining !== 1 ? "s" : ""}...
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 rounded-b-xl flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={filtered.length === 0 || exporting}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exporting && (
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            Export {formatType.toUpperCase()}
          </button>
        </div>
      </div>
    </div>
  );
}
