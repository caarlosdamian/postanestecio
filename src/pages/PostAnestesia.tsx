import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layout } from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  HeartPulse, CheckCircle2, AlertCircle, XCircle,
  ChevronRight, Info, Activity
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { RiskLevel } from '@/lib/index';

// ─── ALDRETE DATA ───────────────────────────────────────────────────────────
const aldreteItems = [
  {
    id: 'actividad',
    label: 'Actividad Motora',
    icon: '🦾',
    options: [
      { score: 2, description: 'Mueve 4 extremidades voluntariamente o a la orden' },
      { score: 1, description: 'Mueve 2 extremidades voluntariamente o a la orden' },
      { score: 0, description: 'Sin movimiento voluntario' },
    ],
  },
  {
    id: 'respiracion',
    label: 'Respiración',
    icon: '🫁',
    options: [
      { score: 2, description: 'Respira profundo y tose libremente' },
      { score: 1, description: 'Disnea o respiración limitada' },
      { score: 0, description: 'Apnea o ventilación mecánica' },
    ],
  },
  {
    id: 'circulacion',
    label: 'Circulación (PA)',
    icon: '💓',
    options: [
      { score: 2, description: 'PA ±20 mmHg del valor preanestésico' },
      { score: 1, description: 'PA ±20-50 mmHg del valor preanestésico' },
      { score: 0, description: 'PA >50 mmHg del valor preanestésico' },
    ],
  },
  {
    id: 'consciencia',
    label: 'Consciencia',
    icon: '🧠',
    options: [
      { score: 2, description: 'Totalmente despierto, orientado en tiempo y lugar' },
      { score: 1, description: 'Despertable al llamado, obedece órdenes simples' },
      { score: 0, description: 'No responde a estímulos verbales' },
    ],
  },
  {
    id: 'saturacion',
    label: 'Saturación O₂',
    icon: '🩸',
    options: [
      { score: 2, description: 'SpO₂ >92% con aire ambiente' },
      { score: 1, description: 'SpO₂ >90% requiere O₂ suplementario' },
      { score: 0, description: 'SpO₂ <90% aun con O₂ suplementario' },
    ],
  },
];

// ─── RAMSAY DATA ────────────────────────────────────────────────────────────
const ramsayLevels = [
  { score: 1, label: 'Ansioso / Agitado', description: 'Ansioso, agitado o inquieto', riskLevel: 'high' as RiskLevel, target: false },
  { score: 2, label: 'Cooperador', description: 'Cooperador, orientado y tranquilo', riskLevel: 'low' as RiskLevel, target: true },
  { score: 3, label: 'Dormido leve', description: 'Responde a órdenes verbales', riskLevel: 'low' as RiskLevel, target: true },
  { score: 4, label: 'Dormido moderado', description: 'Respuesta rápida a estímulo glabelar o ruido', riskLevel: 'medium' as RiskLevel, target: false },
  { score: 5, label: 'Dormido profundo', description: 'Respuesta lenta a estímulo glabelar o ruido', riskLevel: 'medium' as RiskLevel, target: false },
  { score: 6, label: 'Sin respuesta', description: 'No responde a ningún estímulo', riskLevel: 'high' as RiskLevel, target: false },
];

// ─── RASS DATA ───────────────────────────────────────────────────────────────
const rassLevels = [
  { score: +4, label: 'Combativo', description: 'Violento, peligro inmediato para el personal', category: 'agitation' as const, riskLevel: 'high' as RiskLevel },
  { score: +3, label: 'Muy agitado', description: 'Intenta quitarse tubos o catéteres, agresivo', category: 'agitation' as const, riskLevel: 'high' as RiskLevel },
  { score: +2, label: 'Agitado', description: 'Movimientos frecuentes sin propósito, lucha con el ventilador', category: 'agitation' as const, riskLevel: 'high' as RiskLevel },
  { score: +1, label: 'Inquieto', description: 'Ansioso, movimientos no agresivos', category: 'agitation' as const, riskLevel: 'medium' as RiskLevel },
  { score: 0, label: 'Alerta y calmado', description: 'Estado óptimo, despierto y tranquilo', category: 'alert' as const, riskLevel: 'low' as RiskLevel },
  { score: -1, label: 'Somnoliento', description: 'No totalmente alerta, pero sostenido >10 seg al llamado', category: 'sedation' as const, riskLevel: 'low' as RiskLevel },
  { score: -2, label: 'Sedación leve', description: 'Despertar breve (<10 seg) con contacto ocular al llamado', category: 'sedation' as const, riskLevel: 'low' as RiskLevel },
  { score: -3, label: 'Sedación moderada', description: 'Movimiento o apertura ocular al llamado (sin contacto)', category: 'sedation' as const, riskLevel: 'medium' as RiskLevel },
  { score: -4, label: 'Sedación profunda', description: 'Sin respuesta al llamado, movimiento a estímulo físico', category: 'sedation' as const, riskLevel: 'medium' as RiskLevel },
  { score: -5, label: 'No despertable', description: 'Sin respuesta a voz ni estímulo físico', category: 'sedation' as const, riskLevel: 'high' as RiskLevel },
];

// ─── ETT DATA ────────────────────────────────────────────────────────────────
interface ETTRow {
  age: string;
  weight: string;
  ettID: string;
  cuffed: string;
  depth: string;
  lma: string;
  blade: string;
}

const ettTable: ETTRow[] = [
  { age: 'Prematuro', weight: '<1 kg', ettID: '2.0', cuffed: '—', depth: '5.5–6', lma: '—', blade: 'Miller 0' },
  { age: 'RN (<28 sem)', weight: '1–2 kg', ettID: '2.5', cuffed: '—', depth: '6–7', lma: '—', blade: 'Miller 0' },
  { age: 'RN término', weight: '3–4 kg', ettID: '3.0–3.5', cuffed: '3.0', depth: '9–10', lma: '1', blade: 'Miller 0–1' },
  { age: '3–6 meses', weight: '5–7 kg', ettID: '3.5', cuffed: '3.0', depth: '10–11', lma: '1', blade: 'Miller 1' },
  { age: '6–12 meses', weight: '7–10 kg', ettID: '3.5–4.0', cuffed: '3.0–3.5', depth: '11–12', lma: '1.5', blade: 'Miller 1' },
  { age: '1–2 años', weight: '10–12 kg', ettID: '4.0–4.5', cuffed: '3.5', depth: '12–13', lma: '1.5', blade: 'Miller 1–2' },
  { age: '2–4 años', weight: '12–16 kg', ettID: '4.5', cuffed: '4.0', depth: '13–14', lma: '2', blade: 'Miller 2' },
  { age: '4–6 años', weight: '16–21 kg', ettID: '5.0', cuffed: '4.5', depth: '14–15', lma: '2', blade: 'Mac 2' },
  { age: '6–8 años', weight: '21–28 kg', ettID: '5.5', cuffed: '5.0', depth: '15–17', lma: '2.5', blade: 'Mac 2' },
  { age: '8–10 años', weight: '28–35 kg', ettID: '6.0', cuffed: '5.5', depth: '17–18', lma: '2.5', blade: 'Mac 2–3' },
  { age: '10–12 años', weight: '35–45 kg', ettID: '6.5', cuffed: '6.0', depth: '18–20', lma: '3', blade: 'Mac 3' },
  { age: '≥12 años / Adulto ♀', weight: '45–65 kg', ettID: '7.0–7.5', cuffed: '7.0', depth: '20–22', lma: '3–4', blade: 'Mac 3' },
  { age: 'Adulto ♂', weight: '>65 kg', ettID: '7.5–8.5', cuffed: '7.5–8.0', depth: '22–24', lma: '4–5', blade: 'Mac 3–4' },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const tabs = [
  { id: 'aldrete', label: 'Aldrete', icon: CheckCircle2 },
  { id: 'ramsay', label: 'Ramsay', icon: Activity },
  { id: 'rass', label: 'RASS', icon: HeartPulse },
  { id: 'ett', label: 'Tubos', icon: ChevronRight },
] as const;
type Tab = typeof tabs[number]['id'];

function getRiskBadge(risk: RiskLevel) {
  if (risk === 'low') return 'bg-success-muted text-success border-success/30';
  if (risk === 'medium') return 'bg-warning-muted text-warning border-warning/30';
  return 'bg-destructive/10 text-destructive border-destructive/30';
}

// ─── COMPONENT ───────────────────────────────────────────────────────────────
export default function PostAnestesia() {
  const [activeTab, setActiveTab] = useState<Tab>('aldrete');
  const [aldreteScores, setAldreteScores] = useState<Record<string, number>>({});
  const [ramsaySelected, setRamsaySelected] = useState<number | null>(null);
  const [rassSelected, setRassSelected] = useState<number | null>(null);

  // Aldrete
  const aldreteTotal = Object.values(aldreteScores).reduce((s, v) => s + v, 0);
  const aldreteComplete = Object.keys(aldreteScores).length === aldreteItems.length;
  const aldreteCanDischarge = aldreteTotal >= 9;
  const aldreteRisk: RiskLevel = aldreteTotal >= 9 ? 'low' : aldreteTotal >= 7 ? 'medium' : 'high';

  return (
    <Layout>
      <div className="space-y-5">
        {/* Header */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-full">
            <HeartPulse className="w-4 h-4" />
            <span className="text-sm font-semibold">Post-Anestesia</span>
          </div>
          <p className="text-muted-foreground text-sm">Escalas de recuperación y vía aérea</p>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-4 gap-1 bg-muted p-1 rounded-xl">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  'flex flex-col items-center gap-0.5 py-2 px-1 rounded-lg text-xs font-medium transition-all duration-200',
                  activeTab === t.id
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >

            {/* ── ALDRETE ─────────────────────────────────────────── */}
            {activeTab === 'aldrete' && (
              <div className="space-y-4">
                <Card className="p-4 bg-info-muted border-info/30">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-info mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-info-foreground">
                      Escala de Aldrete Modificada — Puntaje ≥9/10 requerido para alta de UCPA. Evalúa 5 parámetros fisiológicos.
                    </p>
                  </div>
                </Card>

                {aldreteItems.map((item) => (
                  <Card key={item.id} className="p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{item.icon}</span>
                      <span className="font-semibold text-foreground">{item.label}</span>
                      {aldreteScores[item.id] !== undefined && (
                        <Badge className="ml-auto bg-primary/10 text-primary border-primary/30 font-mono">
                          {aldreteScores[item.id]} pts
                        </Badge>
                      )}
                    </div>
                    <div className="space-y-2">
                      {item.options.map((opt) => (
                        <button
                          key={opt.score}
                          onClick={() => setAldreteScores(prev => ({ ...prev, [item.id]: opt.score }))}
                          className={cn(
                            'w-full text-left px-3 py-2.5 rounded-lg border text-sm transition-all duration-150',
                            aldreteScores[item.id] === opt.score
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-card border-border hover:border-primary/40 hover:bg-primary/5'
                          )}
                        >
                          <span className={cn(
                            'font-mono font-bold mr-2 text-base',
                            aldreteScores[item.id] === opt.score ? 'text-primary-foreground' : 'text-primary'
                          )}>
                            {opt.score}
                          </span>
                          {opt.description}
                        </button>
                      ))}
                    </div>
                  </Card>
                ))}

                {/* Result */}
                {aldreteComplete && (
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  >
                    <Card className={cn(
                      'p-5 border-2 space-y-3',
                      aldreteCanDischarge
                        ? 'bg-success-muted border-success/40'
                        : aldreteRisk === 'medium'
                        ? 'bg-warning-muted border-warning/40'
                        : 'bg-destructive/10 border-destructive/40'
                    )}>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-lg text-foreground">Puntaje Total</span>
                        <span className={cn(
                          'text-4xl font-mono font-black',
                          aldreteCanDischarge ? 'text-success' : aldreteRisk === 'medium' ? 'text-warning' : 'text-destructive'
                        )}>
                          {aldreteTotal}<span className="text-xl text-muted-foreground">/10</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {aldreteCanDischarge
                          ? <CheckCircle2 className="w-5 h-5 text-success" />
                          : <XCircle className="w-5 h-5 text-destructive" />}
                        <span className={cn(
                          'font-semibold text-sm',
                          aldreteCanDischarge ? 'text-success' : 'text-destructive'
                        )}>
                          {aldreteCanDischarge
                            ? 'ALTA DE UCPA AUTORIZADA'
                            : 'CONTINUAR EN UCPA — NO APTO PARA ALTA'}
                        </span>
                      </div>
                      <div className="w-full bg-border rounded-full h-2.5 overflow-hidden">
                        <motion.div
                          className={cn('h-full rounded-full', aldreteCanDischarge ? 'bg-success' : aldreteRisk === 'medium' ? 'bg-warning' : 'bg-destructive')}
                          initial={{ width: 0 }}
                          animate={{ width: `${(aldreteTotal / 10) * 100}%` }}
                          transition={{ duration: 0.5, ease: 'easeOut' }}
                        />
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => setAldreteScores({})}
                      >
                        Reiniciar evaluación
                      </Button>
                    </Card>
                  </motion.div>
                )}
              </div>
            )}

            {/* ── RAMSAY ──────────────────────────────────────────── */}
            {activeTab === 'ramsay' && (
              <div className="space-y-4">
                <Card className="p-4 bg-info-muted border-info/30">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-info mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-info-foreground">
                      Escala de Ramsay — Evalúa nivel de sedación. Objetivo terapéutico: nivel 2–3. Diseñada para sedación en UCI y post-quirúrgico.
                    </p>
                  </div>
                </Card>

                <div className="space-y-2">
                  {ramsayLevels.map((lvl) => (
                    <button
                      key={lvl.score}
                      onClick={() => setRamsaySelected(lvl.score)}
                      className={cn(
                        'w-full text-left px-4 py-3 rounded-xl border-2 transition-all duration-150 flex items-center gap-3',
                        ramsaySelected === lvl.score
                          ? lvl.riskLevel === 'low'
                            ? 'bg-success-muted border-success text-foreground'
                            : lvl.riskLevel === 'medium'
                            ? 'bg-warning-muted border-warning text-foreground'
                            : 'bg-destructive/10 border-destructive text-foreground'
                          : 'bg-card border-border hover:border-primary/30'
                      )}
                    >
                      <span className={cn(
                        'text-2xl font-mono font-black w-8 text-center flex-shrink-0',
                        lvl.riskLevel === 'low' ? 'text-success' : lvl.riskLevel === 'medium' ? 'text-warning' : 'text-destructive'
                      )}>
                        {lvl.score}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">{lvl.label}</span>
                          {lvl.target && (
                            <Badge className="text-xs bg-success-muted text-success border-success/30">✓ Objetivo</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{lvl.description}</p>
                      </div>
                    </button>
                  ))}
                </div>

                {ramsaySelected !== null && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                    {(() => {
                      const sel = ramsayLevels.find(l => l.score === ramsaySelected)!;
                      return (
                        <Card className={cn('p-4 border-2', getRiskBadge(sel.riskLevel))}>
                          <p className="font-bold text-base">Nivel Ramsay: {sel.score} — {sel.label}</p>
                          <p className="text-sm mt-1">{
                            sel.riskLevel === 'low'
                              ? 'Sedación en rango terapéutico óptimo.'
                              : sel.riskLevel === 'medium'
                              ? 'Sedación profunda — vigilar vía aérea y hemodinámica.'
                              : sel.score === 1
                              ? 'Paciente agitado — considerar analgesia o sedación.'
                              : 'Sedación excesiva — reducir o suspender agentes sedantes.'
                          }</p>
                        </Card>
                      );
                    })()}
                  </motion.div>
                )}
              </div>
            )}

            {/* ── RASS ────────────────────────────────────────────── */}
            {activeTab === 'rass' && (
              <div className="space-y-4">
                <Card className="p-4 bg-info-muted border-info/30">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-info mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-info-foreground">
                      RASS (Richmond Agitation-Sedation Scale) — Escala validada de 10 puntos (+4 a -5). Meta recomendada UCI: 0 a -2. Evalúa agitación y sedación.
                    </p>
                  </div>
                </Card>

                {/* Categories */}
                {(['agitation', 'alert', 'sedation'] as const).map((cat) => {
                  const catLevels = rassLevels.filter(l => l.category === cat);
                  const catLabel = cat === 'agitation' ? '⚡ Agitación' : cat === 'alert' ? '✅ Alerta' : '💤 Sedación';
                  return (
                    <div key={cat} className="space-y-2">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1">{catLabel}</p>
                      {catLevels.map((lvl) => (
                        <button
                          key={lvl.score}
                          onClick={() => setRassSelected(lvl.score)}
                          className={cn(
                            'w-full text-left px-4 py-3 rounded-xl border-2 transition-all duration-150 flex items-center gap-3',
                            rassSelected === lvl.score
                              ? lvl.riskLevel === 'low'
                                ? 'bg-success-muted border-success'
                                : lvl.riskLevel === 'medium'
                                ? 'bg-warning-muted border-warning'
                                : 'bg-destructive/10 border-destructive'
                              : 'bg-card border-border hover:border-primary/30'
                          )}
                        >
                          <span className={cn(
                            'text-2xl font-mono font-black w-10 text-center flex-shrink-0',
                            lvl.riskLevel === 'low' ? 'text-success' : lvl.riskLevel === 'medium' ? 'text-warning' : 'text-destructive'
                          )}>
                            {lvl.score > 0 ? `+${lvl.score}` : lvl.score}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm">{lvl.label}</p>
                            <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{lvl.description}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  );
                })}

                {rassSelected !== null && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                    {(() => {
                      const sel = rassLevels.find(l => l.score === rassSelected)!;
                      const isTarget = rassSelected >= -2 && rassSelected <= 0;
                      return (
                        <Card className={cn('p-4 border-2 space-y-2', getRiskBadge(sel.riskLevel))}>
                          <div className="flex items-center gap-2">
                            {isTarget ? <CheckCircle2 className="w-5 h-5 text-success" /> : <AlertCircle className="w-5 h-5 text-warning" />}
                            <p className="font-bold">RASS {rassSelected > 0 ? `+${rassSelected}` : rassSelected}: {sel.label}</p>
                          </div>
                          <p className="text-sm">{
                            isTarget
                              ? 'Rango terapéutico ideal para paciente en UCI/UCPA.'
                              : rassSelected > 0
                              ? 'Agitación — valorar analgesia (principio analgesia-primero), causa subyacente, y titulación de sedante.'
                              : rassSelected <= -3
                              ? 'Sobre-sedación — reducir infusión, evaluar necesidad de SAT (Spontaneous Awakening Trial).'
                              : 'Sedación leve-moderada — vigilar y titular según objetivo clínico.'
                          }</p>
                          <div className="text-xs text-muted-foreground border-t border-border/50 pt-2 mt-1">
                            Meta UCI recomendada: RASS 0 a -2
                          </div>
                        </Card>
                      );
                    })()}
                  </motion.div>
                )}
              </div>
            )}

            {/* ── TUBOS / ETT ─────────────────────────────────────── */}
            {activeTab === 'ett' && (
              <div className="space-y-4">
                <Card className="p-4 bg-info-muted border-info/30">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-info mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-info-foreground space-y-1">
                      <p><strong>Fórmula pediátrica (≥1 año):</strong></p>
                      <p>• DI sin cuff = (Edad/4) + 4</p>
                      <p>• DI con cuff = (Edad/4) + 3.5</p>
                      <p>• Profundidad labial = DI × 3 (o edad/2 + 12 cm)</p>
                    </div>
                  </div>
                </Card>

                {/* Table */}
                <Card className="overflow-hidden">
                  <div className="px-4 py-3 bg-primary text-primary-foreground">
                    <p className="font-bold text-sm">Referencia por Edad / Peso</p>
                    <p className="text-xs text-primary-foreground/70 mt-0.5">DI = Diámetro interno (mm)</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-border bg-muted">
                          <th className="text-left px-3 py-2 font-semibold text-muted-foreground">Edad</th>
                          <th className="text-center px-2 py-2 font-semibold text-muted-foreground">Peso</th>
                          <th className="text-center px-2 py-2 font-semibold text-muted-foreground">Sin cuff</th>
                          <th className="text-center px-2 py-2 font-semibold text-muted-foreground">Con cuff</th>
                          <th className="text-center px-2 py-2 font-semibold text-muted-foreground">Prof. cm</th>
                          <th className="text-center px-2 py-2 font-semibold text-muted-foreground">LMA</th>
                          <th className="text-center px-2 py-2 font-semibold text-muted-foreground">Hoja</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ettTable.map((row, i) => (
                          <tr key={i} className={cn('border-b border-border/50', i % 2 === 0 ? 'bg-card' : 'bg-muted/30')}>
                            <td className="px-3 py-2.5 font-medium text-foreground whitespace-nowrap">{row.age}</td>
                            <td className="px-2 py-2.5 text-center text-muted-foreground">{row.weight}</td>
                            <td className="px-2 py-2.5 text-center font-mono font-bold text-primary">{row.ettID}</td>
                            <td className="px-2 py-2.5 text-center font-mono font-semibold text-info">{row.cuffed}</td>
                            <td className="px-2 py-2.5 text-center font-mono text-foreground">{row.depth}</td>
                            <td className="px-2 py-2.5 text-center font-mono text-warning">{row.lma}</td>
                            <td className="px-2 py-2.5 text-center text-muted-foreground text-xs">{row.blade}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>

                {/* LMA sizes legend */}
                <Card className="p-4 space-y-3">
                  <p className="font-semibold text-sm text-foreground">Mascarilla Laríngea (LMA) — Tamaños</p>
                  <div className="space-y-2">
                    {[
                      { size: '1', patient: 'Neonato / hasta 5 kg', volume: '4 mL' },
                      { size: '1.5', patient: '5–10 kg (lactante)', volume: '7 mL' },
                      { size: '2', patient: '10–20 kg (niño pequeño)', volume: '10 mL' },
                      { size: '2.5', patient: '20–30 kg (niño)', volume: '14 mL' },
                      { size: '3', patient: '30–50 kg / Adulto pequeño', volume: '20 mL' },
                      { size: '4', patient: '50–70 kg / Adulto normal', volume: '30 mL' },
                      { size: '5', patient: '>70 kg / Adulto grande', volume: '40 mL' },
                    ].map((lma) => (
                      <div key={lma.size} className="flex items-center gap-3 px-3 py-2 bg-muted rounded-lg">
                        <span className="font-mono font-black text-lg text-primary w-8 text-center">{lma.size}</span>
                        <div className="flex-1">
                          <p className="text-xs font-medium text-foreground">{lma.patient}</p>
                        </div>
                        <span className="font-mono text-xs text-muted-foreground">{lma.volume}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Clinical tip */}
                <Card className="p-4 bg-warning-muted border-warning/30">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-warning mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-warning-foreground space-y-1">
                      <p className="font-semibold">Recordatorios clínicos</p>
                      <p>• Verificar cuff: presión ≤20-25 cmH₂O para evitar lesión traqueal</p>
                      <p>• Confirmar posición: auscultación bilateral + capnografía</p>
                      <p>• En &lt;8 años preferir tubo sin cuff para reducir subglótico</p>
                    </div>
                  </div>
                </Card>
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>
    </Layout>
  );
}
