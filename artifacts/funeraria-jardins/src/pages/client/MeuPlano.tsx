import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useGetClienteByCpf } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, User, Heart } from "lucide-react";
import { formatCurrency, getPlanoValor } from "@/lib/format";

const PLANO_BENEFICIOS = {
  'BRONZE': {
    carencia: '90 dias',
    itens: [
      'Urna OX com visor',
      'Higienização (Banho)',
      'Carro fúnebre remoção',
      'Carro fúnebre sepultamento',
      'Montagem de velório',
      '1 Abastecimento café/chá/bolacha'
    ]
  },
  'PRATA': {
    carencia: '90 dias',
    itens: [
      'Urna OOX com visor',
      'Higienização (Banho)',
      'Carro fúnebre remoção',
      'Carro fúnebre sepultamento',
      'Montagem de velório',
      '1 Abastecimento café/chá/bolacha'
    ]
  },
  'OURO': {
    carencia: '90 dias',
    itens: [
      'Urna plano com varão e visor',
      'Higienização',
      'Ornamentação artificial',
      'Carro fúnebre remoção',
      'Carro fúnebre sepultamento',
      'Montagem de velório',
      '1 Abastecimento café/chá/bolacha'
    ]
  },
  'DIAMANTE': {
    carencia: '180 dias',
    itens: [
      'Urna plano com varão e visor (Premium)',
      'Tanatopraxia inclusa',
      'Higienização',
      'Ornamentação artificial',
      'Carro fúnebre remoção',
      'Carro fúnebre sepultamento',
      'Montagem de velório',
      '1 Abastecimento café/chá/bolacha'
    ]
  }
};

export default function MeuPlano() {
  const [, setLocation] = useLocation();
  const [cpf, setCpf] = useState<string | null>(null);

  useEffect(() => {
    const savedCpf = localStorage.getItem("jardins_cpf");
    if (!savedCpf) {
      setLocation("/client");
    } else {
      setCpf(savedCpf);
    }
  }, [setLocation]);

  const { data: cliente, isLoading } = useGetClienteByCpf(cpf || "", {
    query: { enabled: !!cpf }
  });

  if (isLoading || !cliente) {
    return <div className="p-8 text-center">Carregando...</div>;
  }

  const beneficios = PLANO_BENEFICIOS[cliente.plano as keyof typeof PLANO_BENEFICIOS];
  const maxDependentes = 6;
  const dependentes = cliente.dependentes || [];
  const emptySlots = Math.max(0, maxDependentes - dependentes.length);

  return (
    <div className="p-4 space-y-6">
      <Card className="bg-primary text-primary-foreground border-none overflow-hidden relative">
        <div className="absolute right-[-20px] top-[-20px] opacity-10">
          <Shield className="w-40 h-40" />
        </div>
        <CardContent className="pt-6 relative z-10">
          <Badge className="bg-secondary text-secondary-foreground hover:bg-secondary mb-4 uppercase text-sm px-3 py-1">
            Plano {cliente.plano}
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
                  <div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-secondary shrink-0"></div>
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
          <span className="text-sm text-muted-foreground">{dependentes.length}/{maxDependentes} vagas</span>
        </div>
        
        <div className="space-y-3">
          {dependentes.map((dep) => (
            <Card key={dep.id} className="shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium leading-none mb-1">{dep.nome}</p>
                  <p className="text-xs text-muted-foreground">{dep.parentesco} • {dep.idade} anos</p>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {Array.from({ length: emptySlots }).map((_, i) => (
            <Card key={`empty-${i}`} className="border-dashed bg-muted/30">
              <CardContent className="p-4 flex items-center gap-4 opacity-50">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium text-muted-foreground">Vaga Disponível</p>
                  <p className="text-xs text-muted-foreground">Fale com o suporte para adicionar</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
