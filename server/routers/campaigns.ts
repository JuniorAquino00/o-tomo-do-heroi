import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db";

export const campaignsRouter = router({
  create: protectedProcedure
    .input(z.object({
      name: z.string().min(1).max(255),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return await db.createCampaign({
        name: input.name,
        description: input.description,
        ownerId: ctx.user.id,
      });
    }),

  list: protectedProcedure
    .query(async ({ ctx }) => {
      return await db.getCampaignsByUser(ctx.user.id);
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return await db.getCampaignById(input.id);
    }),

  joinByShareCode: protectedProcedure
    .input(z.object({ shareCode: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const campaign = await db.getCampaignByShareCode(input.shareCode);
      if (!campaign) {
        throw new Error("Código de campanha inválido");
      }
      
      // Adicionar o usuário como membro da campanha
      await db.joinCampaign(campaign.id, ctx.user.id);
      
      return campaign;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Verificar se o usuário é o dono da campanha
      const campaign = await db.getCampaignById(input.id);
      if (!campaign) {
        throw new Error("Campanha não encontrada");
      }
      if (campaign.ownerId !== ctx.user.id) {
        throw new Error("Apenas o dono pode deletar a campanha");
      }
      
      await db.deleteCampaign(input.id);
      return { success: true };
    }),
});

