import { NavLink } from 'react-router-dom';
import { Calculator, ClipboardList, Wind, Syringe, Cross, HeartPulse, Baby } from 'lucide-react';
import { ROUTE_PATHS } from '@/lib/index';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const navItems = [
    {
      path: ROUTE_PATHS.CALCULADORAS,
      icon: Calculator,
      label: 'Calculadoras',
    },
    {
      path: ROUTE_PATHS.ESCALAS,
      icon: ClipboardList,
      label: 'Escalas',
    },
    {
      path: ROUTE_PATHS.VIA_AEREA,
      icon: Wind,
      label: 'Vía Aérea',
    },
    {
      path: ROUTE_PATHS.ANESTESIA,
      icon: Syringe,
      label: 'Anestesia',
    },
    {
      path: ROUTE_PATHS.POSTANESTESIA,
      icon: HeartPulse,
      label: 'Post-Anest.',
    },
    {
      path: ROUTE_PATHS.PEDIATRIA,
      icon: Baby,
      label: 'Pediatría',
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="mx-auto max-w-[430px] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Cross className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold text-foreground">AnestApp</h1>
          </div>
          <div className="px-2 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium">
            v1.0
          </div>
        </div>
      </header>

      <main className="flex-1 w-full mx-auto max-w-[430px] px-4 py-6 pb-24 overflow-y-auto">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="mx-auto max-w-[430px] px-1 py-1.5">
          <div className="grid grid-cols-6 gap-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg transition-all duration-200 ${
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className={`w-4 h-4 ${isActive ? 'scale-110' : ''}`} />
                      <span className="text-[10px] font-medium leading-tight text-center">{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
