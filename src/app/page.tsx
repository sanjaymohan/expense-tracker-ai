"use client";

import { useState } from "react";
import Navigation from "@/components/Navigation";
import SummaryCards from "@/components/SummaryCards";
import Charts from "@/components/Charts";
import ExpenseForm from "@/components/ExpenseForm";
import ExportModal from "@/components/ExportModal";
import { useExpenses } from "@/hooks/useExpenses";

export default function DashboardPage() {
  const { expenses, loaded, addExpense } = useExpenses();
  const [exportOpen, setExportOpen] = useState(false);

  if (!loaded) {
    return (
      <>
        <Navigation />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-48" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-28 bg-gray-200 rounded-xl" />
              ))}
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navigation />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">Overview of your spending</p>
          </div>
          {expenses.length > 0 && (
            <button
              onClick={() => setExportOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export Data
            </button>
          )}
        </div>

        <SummaryCards expenses={expenses} />

        <ExpenseForm onSubmit={addExpense} />

        <Charts expenses={expenses} />

        <ExportModal
          open={exportOpen}
          expenses={expenses}
          onClose={() => setExportOpen(false)}
        />
      </main>
    </>
  );
}
