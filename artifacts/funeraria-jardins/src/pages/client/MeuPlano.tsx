import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import {
  useGetClienteByCpf,
  useCreateDependente,
  useUpdateDependente,
  useDeleteDependente,
  getGetClienteByCpfQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Shield, User, Heart, Pencil, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const PLANO_BENEFICIOS = {
  BRONZE: {
    carencia: "90 dias",
    itens: [
      "Urna OX com visor",
      "Higienização (Banho)",
      "Carro fúnebre para remoção",
      "Carro fúnebre para sepultamento",
      "Montagem de velório",
      "1 Abastecimento de café, chá e bolacha",
    ],
  },
  PRATA: {
    carencia: "90 dias",
    itens: [
      "Urna OOX com visor",
      "Higienização (Banho)",
      "Carro fúnebre para remoção",
      "Carro fúnebre para sepultamento",
      "Montagem de velório",
      "1 Abastecimento de café, chá e bolacha",
    ],
  },
  OURO: {
    carencia: "90 dias",
    itens: [
      "Urna plano com varão e visor",
      "Higienização (Banho)",
      "Ornamentação artificial",
      "Carro fúnebre para remoção",
      "Carro fúnebre para sepultamento",
      "Montagem de velório",
      "1 Abastecimento de café, chá e bolacha",
    ],
  },
  DIAMANTE: {
    carencia: "180 dias",
    itens: [
      "Urna plano com varão e visor (Premium)",
      "Serviço de Tanatopraxia incluso",
      "Higienização (Banho)",
      "Ornamentação artificial",
      "Carro fúnebre para remoção",
      "Carro fúnebre para sepultamento",
      "Montagem de velório",
      "1 Abastecimento de café, chá e bolacha",
    ],
  },
};

type DependenteForm = {
  nome: string;
  parentesco: string;
  idade: string;
};

const FORM_VAZIO: DependenteForm = { nome: "", parentesco: "", idade: "" };

export default function MeuPlano() {
  const [, setLocation] = useLocation();
  const [cpf, setCpf] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [form, setForm] = useState<DependenteForm>(FORM_VAZIO);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    const savedCpf = localStorage.getItem("jardins_cpf");
    if (!savedCpf) {
      setLocation("/client");
    } else {
      setCpf(savedCpf);
    }
  }, [setLocation]);

  const { data: cliente, isLoading } = useGetClienteByCpf(cpf || "", {
    query: { enabled: !!cpf, queryKey: getGetClienteByCpfQueryKey(cpf || "") },
  });

  const criarDependente = useCreateDependente();
  const atualizarDependente = useUpdateDependente();
  const excluirDependente = useDeleteDependente();

  if (isLoading || !cliente) {
    return <div className="p-8 text-center">Carregando...</div>;
  }

  const beneficios =
    PLANO_BENEFICIOS[cliente.plano as keyof typeof PLANO_BENEFICIOS];
  const maxDependentes = 6;
  const dependentes = cliente.dependentes || [];
  const emptySlots = Math.max(0, maxDependentes - dependentes.length);

  const invalidarCliente = () => {
    queryClient.invalidateQueries({
      queryKey: getGetClienteByCpfQueryKey(cpf || ""),
    });
  };

  const abrirNovo = () => {
    setEditandoId(null);
    setForm(FORM_VAZIO);
    setModalAberto(true);
  };

  const abrirEditar = (dep: {
    id: number;
    nome: string;
    parentesco: string;
    idade: number;
  }) => {
    setEditandoId(dep.id);
    setForm({ nome: dep.nome, parentesco: dep.parentesco, idade: String(dep.idade) });
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setEditandoId(null);
    setForm(FORM_VAZIO);
  };

  const salvar = async () => {
    if (!form.nome.trim() || !form.parentesco.trim() || !form.idade) {
      toast({ title: "Preencha todos os campos.", variant: "destructive" });
      return;
    }
    const idadeNum = parseInt(form.idade, 10);
    if (isNaN(idadeNum) || idadeNum < 0 || idadeNum > 130) {
      toast({ title: "Idade inválida.", variant: "destructive" });
      return;
    }

    setSalvando(true);
    try {
      if (editandoId !== null) {
        await atualizarDependente.mutateAsync({
          id: cliente.id,
          depId: editandoId,
          data: { nome: form.nome.trim(), parentesco: form.parentesco.trim(), idade: idadeNum },
        });
        toast({ title: "Dependente atualizado com sucesso." });
      } else {
        await criarDependente.mutateAsync({
          id: cliente.id,
          data: { nome: form.nome.trim(), parentesco: form.parentesco.trim(), idade: idadeNum },
        });
        toast({ title: "Dependente adicionado com sucesso." });
      }
      invalidarCliente();
      fecharModal();
    } catch {
      toast({ title: "Erro ao salvar. Tente novamente.", variant: "destructive" });
    } finally {
      setSalvando(false);
    }
  };

  const excluir = async (depId: number) => {
    if (!confirm("Confirma a remoção deste dependente?")) return;
    try {
      await excluirDependente.mutateAsync({ id: cliente.id, depId });
      toast({ title: "Dependente removido." });
      invalidarCliente();
    } catch {
      toast({ title: "Erro ao remover. Tente novamente.", variant: "destructive" });
    }
  };

  return (
    <div className="p-4 space-y-6">
      <Card className="bg-primary text-primary-foreground border-none overflow-hidden relative">
        <div className="absolute right-[-20px] top-[-20px] opacity-10">
          <Shield className="w-40 h-40" />
        </div>
        <CardContent className="pt-6 relative z-10">
          <Badge className="bg-secondary text-secondary-foreground hover:bg-secondary mb-4 text-sm px-3 py-1 tracking-wide">
            PLANO {cliente.plano}
          </Badge>
          <div className="space-y-1 mb-6">
            <h2 className="text-2xl font-bold font-serif">{cliente.nome}</h2>
            <p className="opacity-80 text-sm">Titular do Plano</p>
          </div>
          <div className="flex items-center gap-2 text-sm bg-black/20 rounded-lg p-3 inline-flex">
            <span className="opacity-80">Carência:</span>
            <span className="font-bold text-secondary">{beneficios?.carencia}</span>
          </div>
        </CardContent>
      </Card>

      <div>
        <h3 className="font-serif font-bold text-lg mb-3 flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" /> Cobertura do Plano
        </h3>
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y divide-border">
              {beneficios?.itens.map((item, i) => (
                <li key={i} className="p-4 text-sm flex items-start gap-3">
                  <div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-secondary shrink-0 mt-2"></div>
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-serif font-bold text-lg flex items-center gap-2">
            <Heart className="w-5 h-5 text-primary" /> Dependentes
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {dependentes.length}/{maxDependentes} vagas
            </span>
            {dependentes.length < maxDependentes && (
              <Button size="sm" variant="outline" className="gap-1 h-8" onClick={abrirNovo}>
                <Plus className="w-3.5 h-3.5" /> Adicionar
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-3">
          {dependentes.map((dep) => (
            <Card key={dep.id} className="shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium leading-none mb-1 truncate">{dep.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    {dep.parentesco} &bull; {dep.idade} anos
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-8 h-8 text-muted-foreground hover:text-primary"
                    onClick={() => abrirEditar(dep)}
                    title="Editar dependente"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-8 h-8 text-muted-foreground hover:text-destructive"
                    onClick={() => excluir(dep.id)}
                    title="Remover dependente"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {Array.from({ length: emptySlots }).map((_, i) => (
            <Card
              key={`empty-${i}`}
              className="border-dashed bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={abrirNovo}
            >
              <CardContent className="p-4 flex items-center gap-4 opacity-50">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium text-muted-foreground">Vaga Disponível</p>
                  <p className="text-xs text-muted-foreground">Toque para adicionar um dependente</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Dialog open={modalAberto} onOpenChange={(open) => !open && fecharModal()}>
        <DialogContent className="max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle>
              {editandoId !== null ? "Editar Dependente" : "Adicionar Dependente"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="dep-nome">Nome completo</Label>
              <Input
                id="dep-nome"
                placeholder="Nome do dependente"
                value={form.nome}
                onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dep-parentesco">Parentesco</Label>
              <Input
                id="dep-parentesco"
                placeholder="Ex: Cônjuge, Filho, Mãe..."
                value={form.parentesco}
                onChange={(e) => setForm((f) => ({ ...f, parentesco: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dep-idade">Idade</Label>
              <Input
                id="dep-idade"
                type="number"
                min={0}
                max={130}
                placeholder="Ex: 35"
                value={form.idade}
                onChange={(e) => setForm((f) => ({ ...f, idade: e.target.value }))}
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={fecharModal} disabled={salvando}>
                Cancelar
              </Button>
              <Button className="flex-1" onClick={salvar} disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
