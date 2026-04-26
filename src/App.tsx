import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { ROUTE_PATHS } from "@/lib/index";
import Calculadoras from "@/pages/Calculadoras";
import Escalas from "@/pages/Escalas";
import ViaAerea from "@/pages/ViaAerea";
import Anestesia from "@/pages/Anestesia";
import PostAnestesia from "@/pages/PostAnestesia";
import Pediatria from "@/pages/Pediatria";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <MotionConfig reducedMotion="user">
        <Toaster />
        <Sonner />
        <HashRouter>
          <Routes>
            <Route path="/" element={<Navigate to={ROUTE_PATHS.CALCULADORAS} replace />} />
            <Route path={ROUTE_PATHS.CALCULADORAS} element={<Calculadoras />} />
            <Route path={ROUTE_PATHS.ESCALAS} element={<Escalas />} />
            <Route path={ROUTE_PATHS.VIA_AEREA} element={<ViaAerea />} />
            <Route path={ROUTE_PATHS.ANESTESIA} element={<Anestesia />} />
            <Route path={ROUTE_PATHS.POSTANESTESIA} element={<PostAnestesia />} />
            <Route path={ROUTE_PATHS.PEDIATRIA} element={<Pediatria />} />
          </Routes>
        </HashRouter>
      </MotionConfig>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;