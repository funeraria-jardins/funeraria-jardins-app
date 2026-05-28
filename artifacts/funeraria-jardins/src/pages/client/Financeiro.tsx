import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useGetClienteByCpf, useListFinanceiro, getListFinanceiroQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Copy, AlertCircle, CheckCircle2 } from "lucide-react";
import { formatCurrency, getPlanoValor, generatePixPayload, formatDate } from "@/lib/format";

export default function Financeiro() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [cpf, setCpf] = useState<string | null>(null);

  useEffect(() => {
    const savedCpf = localStorage.getItem("jardins_cpf");
    if (!savedCpf) {
      setLocation("/client");
    } else {
      setCpf(savedCpf);
    }
  }, [setLocation]);

  const { data: cliente, isLoading: isLoadingCliente } = useGetClienteByCpf(cpf || "", {
    query: { enabled: !!cpf }
  });

  const { data: historico, isLoading: isLoadingHist } = useListFinanceiro(cliente?.id || 0, {
    query: { enabled: !!cliente?.id, queryKey: getListFinanceiroQueryKey(cliente?.id || 0) }
  });

  if (isLoadingCliente || !cliente) {
    return <div className="p-8 text-center">Carregando...</div>;
  }

  const valorPlano = getPlanoValor(cliente.plano);
  const pixPayload = generatePixPayload(valorPlano);

  const copyPix = () => {
    navigator.clipboard.writeText(pixPayload);
    toast({ title: "PIX Copiado!", description: "Código copiado para a área de transferência." });
  };

  return (
    <div className="p-4 space-y-6">
      <Card className={`border-2 ${cliente.status === 'Ativo' ? 'border-primary/20' : 'border-destructive/20'}`}>
        <CardContent className="pt-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm text-muted-foreground font-medium mb-1">Status da Mensalidade</p>
              {cliente.status === 'Ativo' ? (
                <div className="flex items-center gap-2 text-primary font-bold text-lg">
                  <CheckCircle2 className="w-5 h-5" /> Em dia
                </div>
              ) : (
                <div className="flex items-center gap-2 text-destructive font-bold text-lg">
                  <AlertCircle className="w-5 h-5" /> Inadimplente
                </div>
              )}
            </div>
            <Badge variant="outline" className="bg-secondary/10 text-secondary border-secondary/20 tracking-wide">
              PLANO {cliente.plano}
            </Badge>
          </div>

          <div className="bg-muted/50 rounded-xl p-6 text-center space-y-4">
            <p className="text-sm text-muted-foreground">Valor mensal</p>
            <p className="text-4xl font-bold">{formatCurrency(valorPlano)}</p>
            
            <div className="pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground mb-4">Pague via PIX usando o código abaixo</p>
              <div className="bg-white p-2 rounded-lg inline-block shadow-sm mb-4">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(pixPayload)}`} 
                  alt="QR Code PIX" 
                  className="w-[150px] h-[150px]"
                />
              </div>
              <Button onClick={copyPix} className="w-full gap-2 text-base py-6" variant="secondary">
                <Copy className="w-5 h-5" />
                Copiar Código PIX
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div>
        <h3 className="font-serif font-bold text-lg mb-3">Histórico de Pagamentos</h3>
        {isLoadingHist ? (
          <p className="text-center text-muted-foreground py-4">Carregando histórico...</p>
        ) : historico?.length === 0 ? (
          <p className="text-center text-muted-foreground py-4 bg-card rounded-lg border border-border">Nenhum histórico encontrado.</p>
        ) : (
          <div className="space-y-3">
            {historico?.map((item) => (
              <Card key={item.id} className="shadow-sm">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{item.descricao}</p>
                    <p className="text-sm text-muted-foreground">{formatDate(item.data)}</p>
                  </div>
                  <div className={`font-bold ${item.tipo === 'pagamento' ? 'text-primary' : 'text-destructive'}`}>
                    {item.tipo === 'pagamento' ? '+' : '-'}{formatCurrency(item.valor)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
