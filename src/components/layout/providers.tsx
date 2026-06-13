"use client";

import { CopilotKit } from "@copilotkit/react-core";
import { EmployeeContext, useEmployeeState } from "@/hooks/use-employee-context";

export function Providers({ children }: { children: React.ReactNode }) {
  const employeeState = useEmployeeState();

  return (
    <EmployeeContext.Provider value={employeeState}>
      <CopilotKit
        runtimeUrl="/api/copilotkit"
        headers={{ "x-employee-id": employeeState.employee.id }}
      >
        {children}
      </CopilotKit>
    </EmployeeContext.Provider>
  );
}
