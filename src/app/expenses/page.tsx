"use client";

import { useState, useMemo } from "react";
import Navigation from "@/components/Navigation";
import ExpenseForm from "@/components/ExpenseForm";
import ExpenseFilterBar from "@/components/ExpenseFilters";
import ExpenseList from "@/components/ExpenseList";
import ConfirmDialog from "@/components/ConfirmDialog";
import ExportModal from "@/components/ExportModal";
import { useExpenses } from "@/hooks/useExpenses";
import { ExpenseFilters, Expense } from "@/lib/types";
import { filterExpenses } from "@/lib/utils";

export default function ExpensesPage() {
  const { expenses, loaded, addExpense, updateExpense, deleteExpense } = useExpenses();
  const [filters, setFilters] = useState<ExpenseFilters>({
    search: "",
    category: "All",
    dateFrom: "",
    dateTo: "",
  });
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  const filtered = useMemo(
    () =>
      filterExpenses(expenses, filters).sort(
        (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
      ),
    [expenses, filters]
  );

  function handleSubmit(data: { amount: number; category: Expense["category"]; description: string; date: string }) {
    if (editingExpense) {
      updateExpense(editingExpense.id, data);
    } else {
      addExpense(data);
    }
  }

  function confirmDelete() {
    if (deleteTarget) {
      deleteExpense(deleteTarget);
      setDeleteTarget(null);
    }
  }

  if (!loaded) {
    return (
      <>
        <Navigation />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-48" />
            <div className="h-40 bg-gray-200 rounded-xl" />
            <div className="h-64 bg-gray-200 rounded-xl" />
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
            <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
            <p className="text-sm text-gray-500 mt-1">Manage and track all your expenses</p>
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

        <ExpenseForm
          onSubmit={handleSubmit}
          editingExpense={editingExpense}
          onCancelEdit={() => setEditingExpense(null)}
        />

        <ExpenseFilterBar filters={filters} onChange={setFilters} resultCount={filtered.length} />

        <ExpenseList
          expenses={filtered}
          onEdit={setEditingExpense}
          onDelete={(id) => setDeleteTarget(id)}
        />

        <ConfirmDialog
          open={deleteTarget !== null}
          title="Delete Expense"
          message="Are you sure you want to delete this expense? This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />

        <ExportModal
          open={exportOpen}
          expenses={filtered}
          onClose={() => setExportOpen(false)}
        />
      </main>
    </>
  );
}
