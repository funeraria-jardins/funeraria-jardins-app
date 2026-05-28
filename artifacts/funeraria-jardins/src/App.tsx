import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AdminLayout } from "./components/admin/AdminLayout";
import { ClientLayout } from "./components/client/ClientLayout";

import Dashboard from "./pages/admin/Dashboard";
import AssociadosList from "./pages/admin/AssociadosList";
import AssociadoDetail from "./pages/admin/AssociadoDetail";
import InadimplentesList from "./pages/admin/InadimplentesList";

import Login from "./pages/client/Login";
import Financeiro from "./pages/client/Financeiro";
import MeuPlano from "./pages/client/MeuPlano";
import Suporte from "./pages/client/Suporte";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Switch>
            <Route path="/admin">
              <AdminLayout><Dashboard /></AdminLayout>
            </Route>
            <Route path="/admin/associados">
              <AdminLayout><AssociadosList /></AdminLayout>
            </Route>
            <Route path="/admin/associados/:id">
              <AdminLayout><AssociadoDetail /></AdminLayout>
            </Route>
            <Route path="/admin/inadimplentes">
              <AdminLayout><InadimplentesList /></AdminLayout>
            </Route>

            <Route path="/client" component={Login} />
            
            <Route path="/client/app/financeiro">
              <ClientLayout><Financeiro /></ClientLayout>
            </Route>
            <Route path="/client/app/plano">
              <ClientLayout><MeuPlano /></ClientLayout>
            </Route>
            <Route path="/client/app/suporte">
              <ClientLayout><Suporte /></ClientLayout>
            </Route>

            <Route path="/">
              <Redirect to="/client" />
            </Route>

            <Route component={NotFound} />
          </Switch>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
