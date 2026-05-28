import { useState } from "react";
import { useListAssociados, getListAssociadosQueryKey, useCreateAssociado } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useSearch } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Search, Plus } from "lucide-react";
import { formatCPF } from "@/lib/format";

export default function AssociadosList() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const statusInicial = params.get("status") ?? "todos";

  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState<string>(statusInicial);
  const [plano, setPlano] = useState<string>("todos");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [newAssoc, setNewAssoc] = useState({
    nome: "", cpf: "", status: "Ativo", plano: "BRONZE", telefone: "", email: "", endereco: ""
  });

  const queryParams: any = {};
  if (busca) queryParams.busca = busca;
  if (status !== "todos") queryParams.status = status;
  if (plano !== "todos") queryParams.plano = plano;

  const { data: associados, isLoading } = useListAssociados(queryParams, {
    query: { queryKey: getListAssociadosQueryKey(queryParams) }
  });

  const createAssociado = useCreateAssociado();

  const handleCreate = () => {
    if (!newAssoc.nome || newAssoc.cpf.length < 11) {
      toast({ title: "Erro", description: "Preencha nome e CPF corretamente.", variant: "destructive" });
      return;
    }
    
    createAssociado.mutate({
      data: newAssoc
    }, {
      onSuccess: () => {
        toast({ title: "Sucesso", description: "Associado cadastrado." });
        setIsDialogOpen(false);
        setNewAssoc({ nome: "", cpf: "", status: "Ativo", plano: "BRONZE", telefone: "", email: "", endereco: "" });
        queryClient.invalidateQueries({ queryKey: getListAssociadosQueryKey() });
      },
      onError: () => {
        toast({ title: "Erro", description: "Falha ao cadastrar associado.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <h2 className="text-3xl font-bold font-serif text-foreground">Associados</h2>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Novo Associado
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Cadastrar Novo Associado</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label>Nome *</Label>
                <Input value={newAssoc.nome} onChange={e => setNewAssoc({...newAssoc, nome: e.target.value})} placeholder="Nome completo" />
              </div>
              <div className="space-y-2">
                <Label>CPF *</Label>
                <Input value={newAssoc.cpf} onChange={e => setNewAssoc({...newAssoc, cpf: e.target.value.replace(/\D/g, '')})} placeholder="Apenas números" maxLength={11} />
              </div>
              <div className="space-y-2">
                <Label>Plano *</Label>
                <Select value={newAssoc.plano} onValueChange={v => setNewAssoc({...newAssoc, plano: v})}>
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
                <Label>Status *</Label>
                <Select value={newAssoc.status} onValueChange={v => setNewAssoc({...newAssoc, status: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ativo">Ativo</SelectItem>
                    <SelectItem value="Inadimplente">Inadimplente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Telefone</Label>
                <Input value={newAssoc.telefone} onChange={e => setNewAssoc({...newAssoc, telefone: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>E-mail</Label>
                <Input value={newAssoc.email} type="email" onChange={e => setNewAssoc({...newAssoc, email: e.target.value})} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Endereço</Label>
                <Input value={newAssoc.endereco} onChange={e => setNewAssoc({...newAssoc, endereco: e.target.value})} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
              <Button onClick={handleCreate} disabled={createAssociado.isPending}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col md:flex-row gap-4 bg-card p-4 rounded-lg border border-border shadow-sm">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
          <Input 
            placeholder="Buscar por nome ou CPF..." 
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os Status</SelectItem>
            <SelectItem value="Ativo">Ativo</SelectItem>
            <SelectItem value="Inadimplente">Inadimplente</SelectItem>
          </SelectContent>
        </Select>
        <Select value={plano} onValueChange={setPlano}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Plano" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os Planos</SelectItem>
            <SelectItem value="BRONZE">BRONZE</SelectItem>
            <SelectItem value="PRATA">PRATA</SelectItem>
            <SelectItem value="OURO">OURO</SelectItem>
            <SelectItem value="DIAMANTE">DIAMANTE</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Nome</TableHead>
              <TableHead>CPF</TableHead>
              <TableHead>Plano</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Dependentes</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Carregando...</TableCell>
              </TableRow>
            ) : associados?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Nenhum associado encontrado.</TableCell>
              </TableRow>
            ) : (
              associados?.map((associado) => (
                <TableRow key={associado.id} className="hover:bg-muted/30">
                  <TableCell className="font-medium">{associado.nome}</TableCell>
                  <TableCell>{formatCPF(associado.cpf)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-secondary/10 text-secondary border-secondary/20">
                      {associado.plano}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={associado.status === 'Ativo' ? 'default' : 'destructive'} 
                      className={associado.status === 'Ativo' ? 'bg-primary hover:bg-primary/90' : ''}>
                      {associado.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">{associado.dependentes?.length || 0}</TableCell>
                  <TableCell className="text-right">
                    <Link href={`/admin/associados/${associado.id}`}>
                      <Button variant="ghost" size="sm">Gerenciar</Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
