import { Link, useLocation } from "wouter";
import { Wallet, Shield, PhoneCall } from "lucide-react";

export function ClientLayout({ children, associadoNome }: { children: React.ReactNode, associadoNome?: string }) {
  const [location] = useLocation();

  const tabs = [
    { href: "/client/app/financeiro", icon: Wallet, label: "Financeiro" },
    { href: "/client/app/plano", icon: Shield, label: "Meu Plano" },
    { href: "/client/app/suporte", icon: PhoneCall, label: "Suporte" },
  ];

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background text-foreground max-w-[430px] mx-auto border-x border-border shadow-2xl relative">
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-4 shadow-md sticky top-0 z-10 flex flex-col justify-end min-h-[100px]">
        <h1 className="text-2xl font-serif font-bold">Funerária Jardins</h1>
        {associadoNome && (
          <p className="text-sm opacity-90 mt-1">Olá, {associadoNome.split(' ')[0]}</p>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-[80px]">
        {children}
      </main>

      {/* Tab Bar */}
      <nav className="bg-card border-t border-border fixed bottom-0 w-full max-w-[430px] flex justify-between px-2 pb-safe z-20">
        {tabs.map((tab) => {
          // Simplistic exact matching or prefix matching
          const isActive = location.startsWith(tab.href);
          return (
            <Link key={tab.href} href={tab.href} className="flex-1">
              <div className={`flex flex-col items-center justify-center py-3 px-1 gap-1 cursor-pointer transition-colors ${
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}>
                <tab.icon className={`w-6 h-6 ${isActive ? "fill-primary/20" : ""}`} />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
