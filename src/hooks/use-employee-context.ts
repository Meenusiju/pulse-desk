"use client";

import { useState, useEffect, createContext, useContext } from "react";
import type { Employee } from "@/lib/types";
import { employees } from "@/lib/mock-data/employees";

interface EmployeeContextValue {
  employee: Employee;
  setEmployeeId: (id: string) => void;
  allEmployees: Employee[];
}

export const EmployeeContext = createContext<EmployeeContextValue>({
  employee: employees[0],
  setEmployeeId: () => {},
  allEmployees: employees,
});

export function useEmployeeContext() {
  return useContext(EmployeeContext);
}

export function useEmployeeState() {
  const [employeeId, setEmployeeId] = useState<string>(employees[0].id);
  const employee = employees.find((e) => e.id === employeeId) ?? employees[0];

  // Persist selection across navigation (session only)
  useEffect(() => {
    const saved = sessionStorage.getItem("pulsedesk-employee");
    if (saved && employees.find((e) => e.id === saved)) {
      setEmployeeId(saved);
    }
  }, []);

  const handleSetEmployee = (id: string) => {
    setEmployeeId(id);
    sessionStorage.setItem("pulsedesk-employee", id);
  };

  return { employee, setEmployeeId: handleSetEmployee, allEmployees: employees };
}
