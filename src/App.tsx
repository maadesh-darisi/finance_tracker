import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/lib/auth-context";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Accounts from "./pages/Accounts";
import Goals from "./pages/Goals";
import Chat from "./pages/Chat";
import Transactions from "./pages/Transactions";
import Challenges from "./pages/Challenges";
import Communities from "./pages/Communities";
import Investments from "./pages/Investments";
import TaxReports from "./pages/TaxReports";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/accounts" element={<Accounts />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/challenges" element={<Challenges />} />
            <Route path="/communities" element={<Communities />} />
            <Route path="/investments" element={<Investments />} />
            <Route path="/tax" element={<TaxReports />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
