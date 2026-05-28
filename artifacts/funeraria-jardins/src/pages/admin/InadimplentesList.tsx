import { useListInadimplentes, getListInadimplentesQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatCPF } from "@/lib/format";
import { AlertCircle } from "lucide-react";

export default function InadimplentesList() {
  const { data: inadimplentes, isLoading } = useListInadimplentes({
    query: { queryKey: getListInadimplentesQueryKey() }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 border-b border-border pb-4">
        <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
          <AlertCircle className="w-6 h-6 text-destructive" />
        </div>
        <div>
          <h2 className="text-3xl font-bold font-serif text-foreground">Inadimplentes</h2>
          <p className="text-muted-foreground">Atenção requerida para estes associados</p>
        </div>
      </div>

      <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Nome</TableHead>
              <TableHead>CPF</TableHead>
              <TableHead>Plano</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Carregando...</TableCell>
              </TableRow>
            ) : inadimplentes?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Nenhum associado inadimplente.</TableCell>
              </TableRow>
            ) : (
              inadimplentes?.map((associado) => (
                <TableRow key={associado.id} className="hover:bg-muted/30">
                  <TableCell className="font-medium">{associado.nome}</TableCell>
                  <TableCell>{formatCPF(associado.cpf)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-secondary/10 text-secondary border-secondary/20">
                      {associado.plano}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/admin/associados/${associado.id}`}>
                      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">Ver Detalhes</Button>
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
