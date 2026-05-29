import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, MessageCircle, MapPin, Clock, AlertTriangle } from "lucide-react";

const TELEFONE = "(095) 99176-7140";
const TELEFONE_RAW = "095991767140";
const WHATSAPP_LINK = "https://wa.me/5595991767140";
const ENDERECO = "Avenida Mário Homem de Melo, 2116 - Mecejana";
const ENDERECO_QUERY = "Avenida+M%C3%A1rio+Homem+de+Melo,2116,Mecejana,Roraima,Brasil";

function abrirMapa() {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  if (isIOS) {
    window.location.href = `maps://maps.apple.com/?q=${ENDERECO_QUERY}`;
  } else {
    window.location.href = `geo:2.8329,-60.6714?q=${ENDERECO_QUERY}`;
  }
}

export default function Suporte() {
  return (
    <div className="p-4 space-y-6">
      <div className="text-center space-y-2 py-4">
        <h2 className="text-2xl font-serif font-bold text-foreground">Como podemos ajudar?</h2>
        <p className="text-muted-foreground text-sm">
          Estamos à disposição 24 horas por dia para atender você e sua família.
        </p>
      </div>

      <Card className="bg-primary text-primary-foreground border-none shadow-xl relative overflow-hidden">
        <div className="absolute right-[-20px] top-[-20px] opacity-10">
          <AlertTriangle className="w-32 h-32" />
        </div>
        <CardContent className="p-6 relative z-10 text-center space-y-4">
          <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold bg-destructive text-destructive-foreground uppercase tracking-wide">
            Plantão 24 Horas
          </span>
          <h3 className="text-3xl font-bold">{TELEFONE}</h3>
          <p className="text-sm opacity-90">
            Em caso de óbito, ligue imediatamente. Nossa equipe tomará todas as providências.
          </p>
          <a href={`tel:${TELEFONE_RAW}`} className="block w-full">
            <Button
              size="lg"
              variant="secondary"
              className="w-full gap-2 font-bold text-lg mt-2"
            >
              <Phone className="w-5 h-5" /> LIGAR AGORA
            </Button>
          </a>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="block">
          <Card className="hover:bg-muted/50 transition-colors h-full cursor-pointer border-border">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-3 h-full">
              <div className="w-12 h-12 rounded-full bg-[#25D366]/10 flex items-center justify-center">
                <MessageCircle className="w-6 h-6 text-[#25D366]" />
              </div>
              <div>
                <p className="font-bold text-sm">WhatsApp</p>
                <p className="text-xs text-muted-foreground">{TELEFONE}</p>
              </div>
            </CardContent>
          </Card>
        </a>

        <div className="block" onClick={abrirMapa}>
          <Card className="hover:bg-muted/50 transition-colors h-full cursor-pointer border-border">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-3 h-full">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-bold text-sm">Nossa Sede</p>
                <p className="text-xs text-muted-foreground">Ver no Mapa</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-sm">Endereço</p>
              <p className="text-sm text-muted-foreground">{ENDERECO}</p>
            </div>
          </div>
          <div className="h-px bg-border w-full"></div>
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-sm">Telefone / WhatsApp</p>
              <p className="text-sm text-muted-foreground">{TELEFONE}</p>
            </div>
          </div>
          <div className="h-px bg-border w-full"></div>
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-sm">Horário de Funcionamento</p>
              <p className="text-sm text-muted-foreground">
                Administrativo: Seg a Sex, 08h às 18h
                <br />
                Plantão Funerário: 24 horas
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Seção de Parceiros */}
      <div>
        <h3 className="font-serif font-bold text-lg mb-4 text-foreground">Parceiros</h3>
        <div className="grid grid-cols-3 gap-3">

          {/* Pague Menos */}
          <div className="bg-white rounded-xl border border-border shadow-sm flex flex-col items-center justify-center p-3 min-h-[90px] gap-2">
            <div className="w-full h-10 flex items-center justify-center">
              <img
                src="/parceiros/pague-menos.png"
                alt="Farmácia Pague Menos"
                className="max-h-10 max-w-full object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                  (e.currentTarget.nextSibling as HTMLElement).style.display = "flex";
                }}
              />
              <div
                style={{ display: "none" }}
                className="w-full h-10 rounded-md bg-[#009640] items-center justify-center"
              >
                <span className="text-white text-[9px] font-bold text-center leading-tight px-1">PAGUE MENOS</span>
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground text-center leading-tight">Pague Menos</p>
          </div>

          {/* Farmácia Popular */}
          <div className="bg-white rounded-xl border border-border shadow-sm flex flex-col items-center justify-center p-3 min-h-[90px] gap-2">
            <div className="w-full h-10 flex items-center justify-center">
              <img
                src="/parceiros/farmacia-popular.png"
                alt="Farmácia Popular"
                className="max-h-10 max-w-full object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                  (e.currentTarget.nextSibling as HTMLElement).style.display = "flex";
                }}
              />
              <div
                style={{ display: "none" }}
                className="w-full h-10 rounded-md bg-[#006eb7] items-center justify-center"
              >
                <span className="text-white text-[9px] font-bold text-center leading-tight px-1">FARMÁCIA POPULAR</span>
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground text-center leading-tight">Farmácia Popular</p>
          </div>

          {/* Santo Remédio */}
          <div className="bg-white rounded-xl border border-border shadow-sm flex flex-col items-center justify-center p-3 min-h-[90px] gap-2">
            <div className="w-full h-10 flex items-center justify-center">
              <img
                src="/parceiros/santo-remedio.png"
                alt="Santo Remédio"
                className="max-h-10 max-w-full object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                  (e.currentTarget.nextSibling as HTMLElement).style.display = "flex";
                }}
              />
              <div
                style={{ display: "none" }}
                className="w-full h-10 rounded-md bg-[#e30613] items-center justify-center"
              >
                <span className="text-white text-[9px] font-bold text-center leading-tight px-1">SANTO REMÉDIO</span>
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground text-center leading-tight">Santo Remédio</p>
          </div>

          {/* Slots vazios — linha de baixo */}
          {[4, 5, 6].map((n) => (
            <div
              key={n}
              className="bg-white rounded-xl border border-dashed border-border flex flex-col items-center justify-center p-3 min-h-[90px] gap-1 opacity-50"
            >
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <span className="text-muted-foreground text-lg font-light">+</span>
              </div>
              <p className="text-[10px] text-muted-foreground text-center">Em breve</p>
            </div>
          ))}

        </div>
      </div>

      <div className="text-center pt-4 pb-8">
        <Button
          variant="outline"
          onClick={() => {
            localStorage.removeItem("jardins_cpf");
            localStorage.removeItem("jardins_nome");
            window.location.href = "/client";
          }}
          className="text-muted-foreground"
        >
          Sair do Aplicativo
        </Button>
      </div>
    </div>
  );
}
