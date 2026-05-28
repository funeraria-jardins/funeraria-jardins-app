import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useGetClienteByCpf } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Download, X } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [cpf, setCpf] = useState("");
  
  // PWA Install Prompt State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    // Check if already logged in
    const savedCpf = localStorage.getItem("jardins_cpf");
    if (savedCpf) {
      setLocation("/client/app/financeiro");
    }

    // PWA Install detection
    const isDismissed = sessionStorage.getItem("pwa_banner_dismissed");
    if (!isDismissed) {
      const userAgent = window.navigator.userAgent.toLowerCase();
      const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
      setIsIos(isIOSDevice);
      
      if (isIOSDevice) {
        // Simple heuristic: if not in standalone mode, show banner
        if (!(window.navigator as any).standalone) {
          setShowInstallBanner(true);
        }
      }

      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        setDeferredPrompt(e);
        setShowInstallBanner(true);
      });
    }
  }, [setLocation]);

  const { refetch, isFetching } = useGetClienteByCpf(cpf.replace(/\D/g, ""), {
    query: { 
      enabled: false,
      retry: false
    }
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCpf = cpf.replace(/\D/g, "");
    if (cleanCpf.length !== 11) {
      toast({ title: "CPF Inválido", description: "Digite um CPF válido.", variant: "destructive" });
      return;
    }

    const { data, isError } = await refetch();
    
    if (isError || !data) {
      toast({ title: "Não encontrado", description: "Associado não encontrado com este CPF.", variant: "destructive" });
    } else {
      localStorage.setItem("jardins_cpf", cleanCpf);
      localStorage.setItem("jardins_nome", data.nome);
      setLocation("/client/app/financeiro");
    }
  };

  const formatCpfInput = (val: string) => {
    const v = val.replace(/\D/g, "").slice(0, 11);
    let f = v;
    if (v.length > 9) f = v.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    else if (v.length > 6) f = v.replace(/(\d{3})(\d{3})(\d{3})/, "$1.$2.$3");
    else if (v.length > 3) f = v.replace(/(\d{3})(\d{3})/, "$1.$2");
    setCpf(f);
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setShowInstallBanner(false);
      }
    }
  };

  const dismissBanner = () => {
    sessionStorage.setItem("pwa_banner_dismissed", "true");
    setShowInstallBanner(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      {showInstallBanner && (
        <div className="fixed top-0 left-0 right-0 bg-primary text-primary-foreground p-4 flex items-start justify-between z-50 shadow-md">
          <div className="flex-1">
            <h3 className="font-bold mb-1 flex items-center gap-2"><Download className="w-4 h-4"/> Instalar Aplicativo</h3>
            {isIos ? (
              <p className="text-xs opacity-90">Para instalar este app no seu celular, clique no menu de compartilhamento do navegador e selecione 'Adicionar à Tela de Início'</p>
            ) : (
              <Button size="sm" variant="secondary" onClick={handleInstallClick} className="mt-2 text-secondary-foreground">Instalar Agora</Button>
            )}
          </div>
          <button onClick={dismissBanner} className="p-1"><X className="w-5 h-5"/></button>
        </div>
      )}

      <div className="w-full max-w-[430px] space-y-8">
        <div className="text-center space-y-2">
          <div className="w-24 h-24 bg-primary rounded-full mx-auto flex items-center justify-center shadow-lg mb-6">
            <span className="text-4xl font-serif text-primary-foreground font-bold">J</span>
          </div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Funerária Jardins</h1>
          <p className="text-muted-foreground">Portal do Associado</p>
        </div>

        <Card className="border-border shadow-xl">
          <CardHeader>
            <CardTitle>Acessar</CardTitle>
            <CardDescription>Informe seu CPF para acessar seu plano.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Input 
                  placeholder="000.000.000-00" 
                  value={cpf}
                  onChange={(e) => formatCpfInput(e.target.value)}
                  className="text-lg py-6 text-center"
                  inputMode="numeric"
                />
              </div>
              <Button type="submit" className="w-full py-6 text-lg font-bold" disabled={isFetching || cpf.length < 14}>
                {isFetching ? "Verificando..." : "Entrar"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
