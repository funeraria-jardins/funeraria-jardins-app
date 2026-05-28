import { Router, type IRouter } from "express";
import { eq, ilike, and, type SQL } from "drizzle-orm";
import { db, associadosTable, dependentesTable, lancamentosFinanceirosTable } from "@workspace/db";
import {
  ListAssociadosQueryParams,
  CreateAssociadoBody,
  GetAssociadoParams,
  GetAssociadoResponse,
  UpdateAssociadoParams,
  UpdateAssociadoBody,
  DeleteAssociadoParams,
  ListDependentesParams,
  CreateDependenteBody,
  CreateDependenteParams,
  UpdateDependenteParams,
  UpdateDependenteBody,
  DeleteDependenteParams,
  ListFinanceiroParams,
  CreateLancamentoFinanceiroParams,
  CreateLancamentoFinanceiroBody,
  GetClienteByCpfParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getAssociadoComDependentes(id: number) {
  const associado = await db.select().from(associadosTable).where(eq(associadosTable.id, id)).limit(1);
  if (!associado[0]) return null;
  const dependentes = await db.select().from(dependentesTable).where(eq(dependentesTable.associadoId, id));
  return { ...associado[0], dependentes };
}

router.get("/associados", async (req, res): Promise<void> => {
  const parsed = ListAssociadosQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { busca, status, plano } = parsed.data;
  const conditions: SQL[] = [];
  if (busca) {
    conditions.push(ilike(associadosTable.nome, `%${busca}%`));
  }
  if (status) {
    conditions.push(eq(associadosTable.status, status));
  }
  if (plano) {
    conditions.push(eq(associadosTable.plano, plano));
  }
  const rows = await db
    .select()
    .from(associadosTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(associadosTable.nome);

  const result = await Promise.all(rows.map(async (a) => {
    const deps = await db.select().from(dependentesTable).where(eq(dependentesTable.associadoId, a.id));
    return { ...a, dependentes: deps };
  }));
  res.json(result);
});

router.post("/associados", async (req, res): Promise<void> => {
  const parsed = CreateAssociadoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [associado] = await db.insert(associadosTable).values(parsed.data).returning();
  res.status(201).json({ ...associado, dependentes: [] });
});

router.get("/associados/:id", async (req, res): Promise<void> => {
  const params = GetAssociadoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const result = await getAssociadoComDependentes(params.data.id);
  if (!result) {
    res.status(404).json({ error: "Associado não encontrado" });
    return;
  }
  res.json(GetAssociadoResponse.parse(result));
});

router.patch("/associados/:id", async (req, res): Promise<void> => {
  const params = UpdateAssociadoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateAssociadoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [updated] = await db.update(associadosTable).set(parsed.data).where(eq(associadosTable.id, params.data.id)).returning();
  if (!updated) {
    res.status(404).json({ error: "Associado não encontrado" });
    return;
  }
  const result = await getAssociadoComDependentes(updated.id);
  res.json(result);
});

router.delete("/associados/:id", async (req, res): Promise<void> => {
  const params = DeleteAssociadoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db.delete(associadosTable).where(eq(associadosTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Associado não encontrado" });
    return;
  }
  res.sendStatus(204);
});

router.get("/associados/:id/dependentes", async (req, res): Promise<void> => {
  const params = ListDependentesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const deps = await db.select().from(dependentesTable).where(eq(dependentesTable.associadoId, params.data.id));
  res.json(deps);
});

router.post("/associados/:id/dependentes", async (req, res): Promise<void> => {
  const params = CreateDependenteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateDependenteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const existentes = await db.select().from(dependentesTable).where(eq(dependentesTable.associadoId, params.data.id));
  if (existentes.length >= 6) {
    res.status(400).json({ error: "Limite de 6 dependentes atingido" });
    return;
  }
  const [dep] = await db.insert(dependentesTable).values({ ...parsed.data, associadoId: params.data.id }).returning();
  res.status(201).json(dep);
});

router.patch("/associados/:id/dependentes/:depId", async (req, res): Promise<void> => {
  const params = UpdateDependenteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateDependenteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [updated] = await db
    .update(dependentesTable)
    .set(parsed.data)
    .where(and(eq(dependentesTable.id, params.data.depId), eq(dependentesTable.associadoId, params.data.id)))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Dependente não encontrado" });
    return;
  }
  res.json(updated);
});

router.delete("/associados/:id/dependentes/:depId", async (req, res): Promise<void> => {
  const params = DeleteDependenteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db
    .delete(dependentesTable)
    .where(and(eq(dependentesTable.id, params.data.depId), eq(dependentesTable.associadoId, params.data.id)))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Dependente não encontrado" });
    return;
  }
  res.sendStatus(204);
});

router.get("/associados/:id/financeiro", async (req, res): Promise<void> => {
  const params = ListFinanceiroParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const lancamentos = await db
    .select()
    .from(lancamentosFinanceirosTable)
    .where(eq(lancamentosFinanceirosTable.associadoId, params.data.id))
    .orderBy(lancamentosFinanceirosTable.data);
  res.json(lancamentos);
});

router.post("/associados/:id/financeiro", async (req, res): Promise<void> => {
  const params = CreateLancamentoFinanceiroParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateLancamentoFinanceiroBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [lancamento] = await db
    .insert(lancamentosFinanceirosTable)
    .values({ ...parsed.data, associadoId: params.data.id })
    .returning();
  res.status(201).json(lancamento);
});

router.get("/dashboard/resumo", async (_req, res): Promise<void> => {
  const todos = await db.select().from(associadosTable);
  const totalAssociados = todos.length;
  const totalAtivos = todos.filter((a) => a.status === "Ativo").length;
  const totalInadimplentes = todos.filter((a) => a.status === "Inadimplente").length;
  const deps = await db.select().from(dependentesTable);
  const totalDependentes = deps.length;

  const planoPorNome: Record<string, number> = {};
  for (const a of todos) {
    planoPorNome[a.plano] = (planoPorNome[a.plano] || 0) + 1;
  }
  const porPlano = Object.entries(planoPorNome).map(([plano, quantidade]) => ({ plano, quantidade }));

  const valorPorPlano: Record<string, number> = { BRONZE: 30, PRATA: 40, OURO: 50, DIAMANTE: 100 };
  const receitaMensalEstimada = todos
    .filter((a) => a.status === "Ativo")
    .reduce((acc, a) => acc + (valorPorPlano[a.plano] || 0), 0);

  res.json({ totalAssociados, totalAtivos, totalInadimplentes, totalDependentes, porPlano, receitaMensalEstimada });
});

router.get("/dashboard/inadimplentes", async (_req, res): Promise<void> => {
  const rows = await db.select().from(associadosTable).where(eq(associadosTable.status, "Inadimplente"));
  const result = await Promise.all(rows.map(async (a) => {
    const deps = await db.select().from(dependentesTable).where(eq(dependentesTable.associadoId, a.id));
    return { ...a, dependentes: deps };
  }));
  res.json(result);
});

router.get("/cliente/:cpf", async (req, res): Promise<void> => {
  const params = GetClienteByCpfParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const cpfLimpo = params.data.cpf.replace(/\D/g, "");
  const [associado] = await db.select().from(associadosTable).where(eq(associadosTable.cpf, cpfLimpo));
  if (!associado) {
    res.status(404).json({ error: "Associado não encontrado" });
    return;
  }
  const deps = await db.select().from(dependentesTable).where(eq(dependentesTable.associadoId, associado.id));
  const depsCliente = deps.map(({ peso: _peso, ...rest }) => rest);
  res.json({ ...associado, dependentes: depsCliente });
});

export default router;
