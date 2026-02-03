import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  processus: router({
    list: publicProcedure.query(async () => {
      return await db.getAllProcessus();
    }),
    getById: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input }) => {
        return await db.getProcessusById(input.id);
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.string(),
        code: z.string(),
        nom: z.string(),
        categorie: z.enum(["metier", "support", "pilotage"]),
        responsable: z.string(),
        objectif: z.string(),
        description: z.string(),
        entrees: z.string(), // JSON string
        sorties: z.string(), // JSON string
        etapes: z.string(), // JSON string
        indicateurs: z.string(), // JSON string
        documents: z.string(), // JSON string
        problemes: z.string(), // JSON string
        solutions: z.string(), // JSON string
        logigramme: z.string().nullable(),
      }))
      .mutation(async ({ input }) => {
        await db.upsertProcessus(input);
        return { success: true };
      }),
  }),
  logigrammes: router({
    getByProcessusId: publicProcedure
      .input(z.object({ processusId: z.string() }))
      .query(async ({ input }) => {
        return await db.getLogigrammesByProcessusId(input.processusId);
      }),
    create: protectedProcedure
      .input(z.object({
        processusId: z.string(),
        nom: z.string(),
        code: z.string(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.upsertLogigramme(input);
        return { success: true, id };
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        nom: z.string(),
        code: z.string(),
      }))
      .mutation(async ({ input }) => {
        await db.updateLogigramme(input.id, input.code, input.nom);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
