import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { 
  useGetAssociado, getGetAssociadoQueryKey, 
  useUpdateAssociado,
  useListDependentes, getListDependentesQueryKey,
  useListFinanceiro, getListFinanceiroQueryKey,
  useCreateDependente, useDeleteDependente, useCreateLancamentoFinanceiro
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { formatCPF, formatCurrency, formatDate } from "@/lib/format";
import { Trash2, Plus, Save } from "lucide-react";

export default function AssociadoDetail() {
  const { id } = useParams<{ id: string }>();
  const associadoId = Number(id);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: associado, isLoading: isLoadingAssoc } = useGetAssociado(associadoId, {
    query: { enabled: !!associadoId, queryKey: getGetAssociadoQueryKey(associadoId) }
  });

  const { data: dependentes, isLoading: isLoadingDep } = useListDependentes(associadoId, {
    query: { enabled: !!associadoId, queryKey: getListDependentesQueryKey(associadoId) }
  });

  const { data: financeiro, isLoading: isLoadingFin } = useListFinanceiro(associadoId, {
    query: { enabled: !!associadoId, queryKey: getListFinanceiroQueryKey(associadoId) }
  });

  const updateAssociado = useUpdateAssociado();
  const createDependente = useCreateDependente();
  const deleteDependente = useDeleteDependente();
  const createLancamento = useCreateLancamentoFinanceiro();

  const [formData, setFormData] = useState({
    nome: "", cpf: "", status: "", plano: "", telefone: "", email: "", endereco: ""
  });

  useEffect(() => {
    if (associado) {
      setFormData({
        nome: associado.nome,
        cpf: associado.cpf,
        status: associado.status,
        plano: associado.plano,
        telefone: associado.telefone || "",
        email: associado.email || "",
        endereco: associado.endereco || ""
      });
    }
  }, [associado]);

  const handleSaveAssociado = () => {
    updateAssociado.mutate({
      id: associadoId,
      data: formData
    }, {
      onSuccess: () => {
        toast({ title: "Sucesso", description: "Dados atualizados com sucesso." });
        queryClient.invalidateQueries({ queryKey: getGetAssociadoQueryKey(associadoId) });
      },
      onError: () => {
        toast({ title: "Erro", description: "Falha ao atualizar dados.", variant: "destructive" });
      }
    });
  };

  const [newDep, setNewDep] = useState({ nome: "", parentesco: "", idade: 0, peso: 0 });
  const [depDialogOpen, setDepDialogOpen] = useState(false);

  const handleAddDependente = () => {
    createDependente.mutate({
      id: associadoId,
      data: newDep
    }, {
      onSuccess: () => {
        toast({ title: "Sucesso", description: "Dependente adicionado." });
        setDepDialogOpen(false);
        setNewDep({ nome: "", parentesco: "", idade: 0, peso: 0 });
        queryClient.invalidateQueries({ queryKey: getListDependentesQueryKey(associadoId) });
      }
    });
  };

  const handleDeleteDependente = (depId: number) => {
    if(confirm("Remover dependente?")) {
      deleteDependente.mutate({ id: associadoId, depId }, {
        onSuccess: () => {
          toast({ title: "Sucesso", description: "Dependente removido." });
          queryClient.invalidateQueries({ queryKey: getListDependentesQueryKey(associadoId) });
        }
      });
    }
  };

  const [newFin, setNewFin] = useState({ descricao: "", valor: 0, tipo: "pagamento", observacao: "" });
  const [finDialogOpen, setFinDialogOpen] = useState(false);

  const handleAddFinanceiro = () => {
    createLancamento.mutate({
      data: { ...newFin, associadoId }
    }, {
      onSuccess: () => {
        toast({ title: "Sucesso", description: "Lançamento adicionado." });
        setFinDialogOpen(false);
        setNewFin({ descricao: "", valor: 0, tipo: "pagamento", observacao: "" });
        queryClient.invalidateQueries({ queryKey: getListFinanceiroQueryKey(associadoId) });
      }
    });
  };

  if (isLoadingAssoc) return <div className="p-8 text-center">Carregando...</div>;
  if (!associado) return <div className="p-8 text-center text-destructive">Associado não encontrado.</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold font-serif text-foreground">Detalhes do Associado</h2>
        <Badge variant={formData.status === 'Ativo' ? 'default' : 'destructive'} className="text-lg px-4 py-1">
          {formData.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Dados Pessoais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>CPF</Label>
                <Input value={formData.cpf} onChange={e => setFormData({...formData, cpf: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={v => setFormData({...formData, status: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ativo">Ativo</SelectItem>
                    <SelectItem value="Inadimplente">Inadimplente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Plano</Label>
                <Select value={formData.plano} onValueChange={v => setFormData({...formData, plano: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BRONZE">BRONZE</SelectItem>
                    <SelectItem value="PRATA">PRATA</SelectItem>
                    <SelectItem value="OURO">OURO</SelectItem>
                    <SelectItem value="DIAMANTE">DIAMANTE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Telefone</Label>
                <Input value={formData.telefone} onChange={e => setFormData({...formData, telefone: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>E-mail</Label>
                <Input value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Endereço</Label>
                <Input value={formData.endereco} onChange={e => setFormData({...formData, endereco: e.target.value})} />
              </div>
            </div>
            <div className="flex justify-end pt-4">
              <Button onClick={handleSaveAssociado} disabled={updateAssociado.isPending} className="gap-2">
                <Save className="w-4 h-4" />
                Salvar Alterações
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Dependentes</CardTitle>
          <Dialog open={depDialogOpen} onOpenChange={setDepDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="gap-2"><Plus className="w-4 h-4"/> Adicionar</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Novo Dependente</DialogTitle></DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Nome</Label>
                  <Input value={newDep.nome} onChange={e => setNewDep({...newDep, nome: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Parentesco</Label>
                  <Input value={newDep.parentesco} onChange={e => setNewDep({...newDep, parentesco: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Idade</Label>
                    <Input type="number" value={newDep.idade || ""} onChange={e => setNewDep({...newDep, idade: Number(e.target.value)})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Peso (kg)</Label>
                    <Input type="number" value={newDep.peso || ""} onChange={e => setNewDep({...newDep, peso: Number(e.target.value)})} />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAddDependente} disabled={createDependente.isPending}>Salvar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Parentesco</TableHead>
                <TableHead>Idade</TableHead>
                <TableHead>Peso</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dependentes?.map(dep => (
                <TableRow key={dep.id}>
                  <TableCell>{dep.nome}</TableCell>
                  <TableCell>{dep.parentesco}</TableCell>
                  <TableCell>{dep.idade} anos</TableCell>
                  <TableCell>{dep.peso ? `${dep.peso} kg` : '-'}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteDependente(dep.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {(!dependentes || dependentes.length === 0) && (
                <TableRow><TableCell colSpan={5} className="text-center py-4 text-muted-foreground">Nenhum dependente cadastrado.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Histórico Financeiro</CardTitle>
          <Dialog open={finDialogOpen} onOpenChange={setFinDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="gap-2"><Plus className="w-4 h-4"/> Novo Lançamento</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Novo Lançamento Financeiro</DialogTitle></DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Descrição</Label>
                  <Input value={newFin.descricao} onChange={e => setNewFin({...newFin, descricao: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Valor (R$)</Label>
                    <Input type="number" value={newFin.valor || ""} onChange={e => setNewFin({...newFin, valor: Number(e.target.value)})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Tipo</Label>
                    <Select value={newFin.tipo} onValueChange={v => setNewFin({...newFin, tipo: v})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pagamento">Pagamento</SelectItem>
                        <SelectItem value="debito">Débito</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Observação</Label>
                  <Input value={newFin.observacao} onChange={e => setNewFin({...newFin, observacao: e.target.value})} />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAddFinanceiro} disabled={createLancamento.isPending}>Salvar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Valor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {financeiro?.map(fin => (
                <TableRow key={fin.id}>
                  <TableCell>{formatDate(fin.data)}</TableCell>
                  <TableCell>{fin.descricao}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={fin.tipo === 'pagamento' ? 'text-primary border-primary/20 bg-primary/10' : 'text-destructive border-destructive/20 bg-destructive/10'}>
                      {fin.tipo}
                    </Badge>
                  </TableCell>
                  <TableCell className={`text-right font-medium ${fin.tipo === 'pagamento' ? 'text-primary' : 'text-destructive'}`}>
                    {fin.tipo === 'pagamento' ? '+' : '-'}{formatCurrency(fin.valor)}
                  </TableCell>
                </TableRow>
              ))}
              {(!financeiro || financeiro.length === 0) && (
                <TableRow><TableCell colSpan={4} className="text-center py-4 text-muted-foreground">Nenhum lançamento encontrado.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
