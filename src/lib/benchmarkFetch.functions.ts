import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { BenchmarkData, BenchmarkKey } from "@/types/mf";
import { fetchBenchmarkSeries } from "./benchmarkFetch.server";

const benchmarkSchema = z.object({ key: z.string() });

export const fetchBenchmark = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => benchmarkSchema.parse(data))
  .handler(async ({ data, context }): Promise<BenchmarkData> => {
    const { data: accessRows, error } = await context.supabase.rpc("claim_access");
    if (error || accessRows?.[0]?.allowed !== true) {
      throw new Error("Access denied: approved sign-in required");
    }
    return fetchBenchmarkSeries(data.key as BenchmarkKey);
  });
