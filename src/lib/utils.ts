import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { Expense, ExpenseFilters, CategorySummary, MonthlySummary, Category, CATEGORIES } from "./types";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), "MMM d, yyyy");
}

export function getTodayString(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function filterExpenses(expenses: Expense[], filters: ExpenseFilters): Expense[] {
  return expenses.filter((expense) => {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const matchesDescription = expense.description.toLowerCase().includes(q);
      const matchesCategory = expense.category.toLowerCase().includes(q);
      if (!matchesDescription && !matchesCategory) return false;
    }

    if (filters.category !== "All" && expense.category !== filters.category) {
      return false;
    }

    if (filters.dateFrom && expense.date < filters.dateFrom) return false;
    if (filters.dateTo && expense.date > filters.dateTo) return false;

    return true;
  });
}

export function getTotalSpending(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function getMonthlySpending(expenses: Expense[]): number {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  return expenses
    .filter((e) => {
      const date = parseISO(e.date);
      return isWithinInterval(date, { start: monthStart, end: monthEnd });
    })
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getCategorySummaries(expenses: Expense[]): CategorySummary[] {
  const total = getTotalSpending(expenses);
  const map = new Map<Category, { total: number; count: number }>();

  for (const cat of CATEGORIES) {
    map.set(cat, { total: 0, count: 0 });
  }

  for (const expense of expenses) {
    const entry = map.get(expense.category)!;
    entry.total += expense.amount;
    entry.count += 1;
  }

  return CATEGORIES.map((category) => {
    const entry = map.get(category)!;
    return {
      category,
      total: entry.total,
      count: entry.count,
      percentage: total > 0 ? (entry.total / total) * 100 : 0,
    };
  })
    .filter((s) => s.count > 0)
    .sort((a, b) => b.total - a.total);
}

export function getMonthlySummaries(expenses: Expense[]): MonthlySummary[] {
  const map = new Map<string, number>();

  for (const expense of expenses) {
    const month = expense.date.substring(0, 7); // YYYY-MM
    map.set(month, (map.get(month) || 0) + expense.amount);
  }

  return Array.from(map.entries())
    .map(([month, total]) => ({
      month: format(parseISO(month + "-01"), "MMM yyyy"),
      total,
    }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-12);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportAsCSV(expenses: Expense[], filename: string): void {
  const headers = ["Date", "Category", "Description", "Amount"];
  const rows = expenses
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((e) => [e.date, e.category, `"${e.description.replace(/"/g, '""')}"`, e.amount.toFixed(2)]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, `${filename}.csv`);
}

export function exportAsJSON(expenses: Expense[], filename: string): void {
  const data = expenses
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((e) => ({
      date: e.date,
      category: e.category,
      description: e.description,
      amount: e.amount,
    }));

  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  triggerDownload(blob, `${filename}.json`);
}

export async function exportAsPDF(expenses: Expense[], filename: string): Promise<void> {
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  const doc = new jsPDF();
  const sorted = expenses.sort((a, b) => b.date.localeCompare(a.date));

  doc.setFontSize(18);
  doc.text("Expense Report", 14, 20);

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated on ${format(new Date(), "MMM d, yyyy")}`, 14, 28);
  doc.text(`Total: $${sorted.reduce((s, e) => s + e.amount, 0).toFixed(2)} | Records: ${sorted.length}`, 14, 34);

  autoTable(doc, {
    startY: 42,
    head: [["Date", "Category", "Description", "Amount"]],
    body: sorted.map((e) => [
      e.date,
      e.category,
      e.description,
      `$${e.amount.toFixed(2)}`,
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [79, 70, 229] },
    alternateRowStyles: { fillColor: [245, 245, 255] },
  });

  doc.save(`${filename}.pdf`);
}

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: "#f97316",
  Transportation: "#3b82f6",
  Entertainment: "#a855f7",
  Shopping: "#ec4899",
  Bills: "#14b8a6",
  Other: "#6b7280",
};
