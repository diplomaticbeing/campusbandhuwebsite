import { useQuery } from "@tanstack/react-query";
import { getScholarships } from "@/lib/scholarships.functions";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { Scholarship } from "@/data/extras";

export function useScholarships(): {
  scholarships: Scholarship[];
  isLoading: boolean;
  error?: string;
} {
  const { data, isLoading, isPending } = useQuery({
    queryKey: ["scholarships-supabase"],
    queryFn: getScholarships,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    enabled: isSupabaseConfigured,
  });

  if (!isSupabaseConfigured) {
    return {
      scholarships: [],
      isLoading: false,
      error: "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.",
    };
  }

  return {
    scholarships: data?.scholarships ?? [],
    isLoading: (isLoading || isPending) && !data,
    error: data?.error,
  };
}
