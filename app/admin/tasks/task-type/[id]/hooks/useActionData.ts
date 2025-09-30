import { useQuery } from "@tanstack/react-query";
import { CustomFieldDto, WorkflowStatusDto } from "@/auto/task-service";

// Hook to fetch custom fields for field selection in actions
export function useGetCustomFields() {
  return useQuery<CustomFieldDto[]>({
    queryKey: ["custom-fields"],
    queryFn: async () => {
      // Replace with your actual API endpoint
      const response = await fetch("/api/custom-fields");
      if (!response.ok) {
        throw new Error("Failed to fetch custom fields");
      }
      return response.json();
    },
  });
}