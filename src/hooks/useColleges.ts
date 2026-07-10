import { useQuery } from "@tanstack/react-query";
import { getColleges } from "@/lib/colleges.functions";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { College } from "@/data/colleges";

export function useColleges(): { colleges: College[]; isLoading: boolean; error?: string } {
  const { data, isLoading, isPending } = useQuery({
    queryKey: ["colleges-supabase"],
    queryFn: getColleges,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    enabled: isSupabaseConfigured,
  });

  if (!isSupabaseConfigured) {
    return {
      colleges: [],
      isLoading: false,
      error: "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.",
    };
  }

  return {
    colleges: data?.colleges ?? [],
    isLoading: (isLoading || isPending) && !data,
    error: data?.error,
  };
}
