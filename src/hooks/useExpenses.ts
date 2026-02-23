"use client";

import { useState, useEffect, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import { Expense, Category } from "@/lib/types";
import { loadExpenses, saveExpenses } from "@/lib/storage";

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setExpenses(loadExpenses());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      saveExpenses(expenses);
    }
  }, [expenses, loaded]);

  const addExpense = useCallback(
    (data: { amount: number; category: Category; description: string; date: string }) => {
      const expense: Expense = {
        id: uuidv4(),
        ...data,
        createdAt: new Date().toISOString(),
      };
      setExpenses((prev) => [expense, ...prev]);
    },
    []
  );

  const updateExpense = useCallback(
    (id: string, data: { amount: number; category: Category; description: string; date: string }) => {
      setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, ...data } : e)));
    },
    []
  );

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return { expenses, loaded, addExpense, updateExpense, deleteExpense };
}
