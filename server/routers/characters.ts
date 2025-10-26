import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db";
import * as dbExt from "../db_extended";
import { getInitialItemsForClass } from "../initialItems";

export const charactersRouter = router({
  create: protectedProcedure
    .input(z.object({
      campaignId: z.string(),
      name: z.string().min(1).max(255),
      race: z.string(),
      class: z.string(),
      description: z.string().optional(),
      level: z.string().optional(),
      hp: z.string().optional(),
      maxHp: z.string().optional(),
      ac: z.string().optional(),
      stats: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Criar personagem SEM geração de imagem (mais rápido)
      const character = await db.createCharacter({
        ...input,
        userId: ctx.user.id,
        portraitUrl: undefined, // Pode ser adicionado depois
      });

      // Adicionar itens iniciais baseados na classe (SEM imagens)
      const initialItems = getInitialItemsForClass(input.class);
      for (const item of initialItems) {
        try {
          await dbExt.createItem({
            characterId: character.id,
            name: item.name,
            description: item.description,
            itemType: item.itemType,
            quantity: item.quantity,
            imageUrl: undefined, // Pode ser adicionado depois
          });
        } catch (error) {
          console.error(`Erro ao criar item ${item.name}:`, error);
        }
      }

      return character;
    }),

  listByCampaign: protectedProcedure
    .input(z.object({ campaignId: z.string() }))
    .query(async ({ input }) => {
      return await db.getCharactersByCampaign(input.campaignId);
    }),

  getMyCharacter: protectedProcedure
    .input(z.object({ campaignId: z.string() }))
    .query(async ({ ctx, input }) => {
      return await db.getCharacterByUserAndCampaign(ctx.user.id, input.campaignId);
    }),
});

