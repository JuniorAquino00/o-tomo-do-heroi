import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db";

export const combatRouter = router({
  startEncounter: protectedProcedure
    .input(z.object({
      campaignId: z.string(),
      name: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      return await db.createEncounter({
        campaignId: input.campaignId,
        name: input.name,
      });
    }),

  getActiveEncounter: protectedProcedure
    .input(z.object({ campaignId: z.string() }))
    .query(async ({ input }) => {
      return await db.getActiveEncounter(input.campaignId);
    }),

  getEntities: protectedProcedure
    .input(z.object({ encounterId: z.string() }))
    .query(async ({ input }) => {
      return await db.getCombatEntitiesByEncounter(input.encounterId);
    }),
});

