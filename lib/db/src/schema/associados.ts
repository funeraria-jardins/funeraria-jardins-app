import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const associadosTable = pgTable("associados", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull(),
  cpf: text("cpf").notNull().unique(),
  status: text("status").notNull().default("Ativo"),
  plano: text("plano").notNull().default("BRONZE"),
  telefone: text("telefone"),
  email: text("email"),
  endereco: text("endereco"),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAssociadoSchema = createInsertSchema(associadosTable).omit({ id: true, criadoEm: true, atualizadoEm: true });
export type InsertAssociado = z.infer<typeof insertAssociadoSchema>;
export type Associado = typeof associadosTable.$inferSelect;

export const dependentesTable = pgTable("dependentes", {
  id: serial("id").primaryKey(),
  associadoId: integer("associado_id").notNull().references(() => associadosTable.id, { onDelete: "cascade" }),
  nome: text("nome").notNull(),
  parentesco: text("parentesco").notNull(),
  idade: integer("idade").notNull(),
  peso: real("peso"),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDependenteSchema = createInsertSchema(dependentesTable).omit({ id: true, criadoEm: true });
export type InsertDependente = z.infer<typeof insertDependenteSchema>;
export type Dependente = typeof dependentesTable.$inferSelect;

export const lancamentosFinanceirosTable = pgTable("lancamentos_financeiros", {
  id: serial("id").primaryKey(),
  associadoId: integer("associado_id").notNull().references(() => associadosTable.id, { onDelete: "cascade" }),
  descricao: text("descricao").notNull(),
  valor: real("valor").notNull(),
  tipo: text("tipo").notNull(),
  data: timestamp("data", { withTimezone: true }).notNull().defaultNow(),
  observacao: text("observacao"),
});

export const insertLancamentoFinanceiroSchema = createInsertSchema(lancamentosFinanceirosTable).omit({ id: true, data: true });
export type InsertLancamentoFinanceiro = z.infer<typeof insertLancamentoFinanceiroSchema>;
export type LancamentoFinanceiro = typeof lancamentosFinanceirosTable.$inferSelect;
