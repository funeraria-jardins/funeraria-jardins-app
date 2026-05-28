import { useGetDashboardResumo, getGetDashboardResumoQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, AlertCircle, Activity, Heart, DollarSign } from "lucide-react";
import { Link } from "wouter";
import { formatCurrency } from "@/lib/format";

export default function Dashboard() {
  const { data: resumo, isLoading } = useGetDashboardResumo({
    query: { queryKey: getGetDashboardResumoQueryKey() }
  });

  if (isLoading || !resumo) {
    return <div className="p-8 text-center text-muted-foreground">Carregando painel...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <h2 className="text-3xl font-bold font-serif text-foreground">Dashboard</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Card clicável: Total de Associados */}
        <Link href="/admin/associados" className="block">
          <Card className="border-l-4 border-l-primary shadow-sm hover:bg-muted/50 cursor-pointer transition-colors h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total de Associados</CardTitle>
              <Users className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold"><span>{resumo.totalAssociados}</span></div>
              <p className="text-xs text-muted-foreground mt-1">Ver todos</p>
            </CardContent>
          </Card>
        </Link>

        {/* Card clicável: Ativos — filtra por status=Ativo */}
        <Link href="/admin/associados?status=Ativo" className="block">
          <Card className="border-l-4 border-l-secondary shadow-sm hover:bg-muted/50 cursor-pointer transition-colors h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Ativos</CardTitle>
              <Activity className="w-4 h-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold"><span>{resumo.totalAtivos}</span></div>
              <p className="text-xs text-muted-foreground mt-1">Ver associados ativos</p>
            </CardContent>
          </Card>
        </Link>

        {/* Card clicável: Inadimplentes */}
        <Link href="/admin/inadimplentes" className="block">
          <Card className="border-l-4 border-l-destructive shadow-sm hover:bg-muted/50 cursor-pointer transition-colors h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-destructive">Inadimplentes</CardTitle>
              <AlertCircle className="w-4 h-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive"><span>{resumo.totalInadimplentes}</span></div>
              <p className="text-xs text-muted-foreground mt-1">Ver lista completa</p>
            </CardContent>
          </Card>
        </Link>

        <Card className="border-l-4 border-l-accent-foreground shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Dependentes</CardTitle>
            <Heart className="w-4 h-4 text-accent-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold"><span>{resumo.totalDependentes}</span></div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-primary text-primary-foreground">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 border-b border-primary-foreground/10 mb-4">
            <CardTitle className="text-lg font-medium">Receita Mensal Estimada</CardTitle>
            <DollarSign className="w-5 h-5 opacity-80" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold"><span>{formatCurrency(resumo.receitaMensalEstimada || 0)}</span></div>
            <p className="text-sm opacity-80 mt-2">Baseado nos associados ativos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribuição por Plano</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {resumo.porPlano?.map((item) => (
                <div key={item.plano} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-secondary"></div>
                    <span className="font-medium text-sm">{item.plano}</span>
                  </div>
                  <span className="font-bold">{item.quantidade}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
