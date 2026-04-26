import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layout } from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Baby, AlertCircle, Info, Syringe,
  Activity, HeartPulse, Stethoscope, Weight
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── TYPES ───────────────────────────────────────────────────────────────────
type RiskLevel = 'low' | 'medium' | 'high';
type PedTab = 'peso' | 'vitales' | 'medicamentos' | 'dispositivos' | 'caudal';

// ─── SIGNOS VITALES NORMALES POR EDAD ────────────────────────────────────────
interface VitalsRow {
  age: string;
  ageGroup: string;
  hrMin: number; hrMax: number;
  rrMin: number; rrMax: number;
  sbpMin: number; sbpMax: number;
  map: string;
  spo2: string;
}
const vitalsTable: VitalsRow[] = [
  { age: 'Prematuro', ageGroup: '<37 sem', hrMin: 120, hrMax: 170, rrMin: 40, rrMax: 70, sbpMin: 40, sbpMax: 60, map: '30–45', spo2: '90–95%' },
  { age: 'RN Término', ageGroup: '0–28 días', hrMin: 100, hrMax: 160, rrMin: 30, rrMax: 60, sbpMin: 60, sbpMax: 90, map: '45–60', spo2: '>95%' },
  { age: 'Lactante', ageGroup: '1–12 meses', hrMin: 100, hrMax: 160, rrMin: 25, rrMax: 50, sbpMin: 70, sbpMax: 100, map: '50–65', spo2: '>95%' },
  { age: 'Lactante mayor', ageGroup: '1–2 años', hrMin: 90, hrMax: 140, rrMin: 20, rrMax: 40, sbpMin: 80, sbpMax: 110, map: '55–70', spo2: '>95%' },
  { age: 'Preescolar', ageGroup: '2–5 años', hrMin: 80, hrMax: 120, rrMin: 20, rrMax: 30, sbpMin: 85, sbpMax: 115, map: '55–75', spo2: '>95%' },
  { age: 'Escolar', ageGroup: '5–12 años', hrMin: 70, hrMax: 110, rrMin: 15, rrMax: 25, sbpMin: 90, sbpMax: 120, map: '60–80', spo2: '>95%' },
  { age: 'Adolescente', ageGroup: '12–18 años', hrMin: 60, hrMax: 100, rrMin: 12, rrMax: 20, sbpMin: 100, sbpMax: 130, map: '65–85', spo2: '>95%' },
];

// Presión mínima aceptable (PALS): PAS = 70 + (edad × 2) para ≥1 año
function minSBPByAge(ageYears: number): number {
  if (ageYears < 1) return 60;
  return 70 + ageYears * 2;
}

// ─── FÓRMULAS DE PESO ESTIMADO ────────────────────────────────────────────────
function calcEstimatedWeight(ageMo: number): { formula: string; weight: number; method: string }[] {
  const ageY = ageMo / 12;
  const results = [];

  if (ageMo <= 12) {
    // <6 meses: (edad_meses + 9) / 2 — para 3-12 meses
    if (ageMo >= 3) {
      results.push({
        method: 'Fórmula clásica (3-12 m)',
        formula: `(${ageMo} + 9) / 2`,
        weight: parseFloat(((ageMo + 9) / 2).toFixed(1)),
      });
    }
    // OMS simplificada
    if (ageMo < 6) {
      results.push({ method: 'OMS simplificada (<6 m)', formula: '(edad_meses × 0.5) + 4', weight: parseFloat((ageMo * 0.5 + 4).toFixed(1)) });
    }
  }

  if (ageY >= 1 && ageY <= 5) {
    results.push({ method: 'APLS/PALS (1-5 años)', formula: `(${ageY.toFixed(1)} + 4) × 2`, weight: parseFloat(((ageY + 4) * 2).toFixed(1)) });
  }
  if (ageY > 5 && ageY <= 12) {
    results.push({ method: 'APLS (5-12 años)', formula: `${ageY.toFixed(1)} × 3 + 7`, weight: parseFloat((ageY * 3 + 7).toFixed(1)) });
  }
  if (ageY >= 1) {
    results.push({ method: 'Fórmula Broselow (general)', formula: `(edad_años × 2) + 8`, weight: parseFloat((ageY * 2 + 8).toFixed(1)) });
  }

  return results;
}

// ─── MEDICAMENTOS DE EMERGENCIA ───────────────────────────────────────────────
interface EmergencyDrug {
  name: string;
  category: string;
  doseKg: string;
  doseUnit: string;
  maxDose: string;
  route: string;
  indication: string;
  notes: string;
  riskLevel: RiskLevel;
}

const emergencyDrugs: EmergencyDrug[] = [
  // RCP
  { name: 'Adrenalina (RCP)', category: 'RCP', doseKg: '0.01', doseUnit: 'mg/kg', maxDose: '1 mg', route: 'IV/IO', indication: 'Paro cardiorrespiratorio / bradicardia con compromiso hemodinámico', notes: 'Repetir c/ 3-5 min. Conc: 1:10,000 (0.1 mg/mL). Vol: 0.1 mL/kg', riskLevel: 'high' },
  { name: 'Atropina', category: 'RCP', doseKg: '0.02', doseUnit: 'mg/kg', maxDose: '1 mg', route: 'IV/IO', indication: 'Bradicardia sinusal, bloqueos vagales', notes: 'Dosis mínima 0.1 mg (evitar paradoja). Dosis máxima pediátrica 0.5 mg', riskLevel: 'high' },
  { name: 'Adenosina', category: 'RCP', doseKg: '0.1', doseUnit: 'mg/kg', maxDose: '6 mg 1ª dosis / 12 mg 2ª', route: 'IV rápido', indication: 'TSV (Taquicardia Supraventricular)', notes: 'Inyección ultrarrápida + flush. Repetir 0.2 mg/kg si no responde', riskLevel: 'medium' },
  { name: 'Amiodarona', category: 'RCP', doseKg: '5', doseUnit: 'mg/kg', maxDose: '300 mg', route: 'IV/IO', indication: 'FV / TVSP refractaria', notes: 'Infundir en 20-60 min. En RCP en bolo lento IV', riskLevel: 'high' },
  { name: 'Bicarbonato sódico', category: 'RCP', doseKg: '1', doseUnit: 'mEq/kg', maxDose: '50 mEq', route: 'IV', indication: 'Acidosis metabólica severa (pH <7.1)', notes: 'Diluir al 50% en <2 años. Solo si acidosis documentada', riskLevel: 'medium' },
  // Anestesia inducción
  { name: 'Propofol', category: 'Inducción', doseKg: '2.5–3.5', doseUnit: 'mg/kg', maxDose: '200 mg', route: 'IV', indication: 'Inducción anestésica pediátrica', notes: 'Reducir en neonatos y lactantes. Titular lentamente. Precaución en cardiopatías', riskLevel: 'medium' },
  { name: 'Ketamina', category: 'Inducción', doseKg: '1–2', doseUnit: 'mg/kg IV / 4–6 IM', maxDose: '400 mg IM', route: 'IV / IM', indication: 'Inducción en urgencias, procedimientos cortos, secuencia rápida', notes: 'Mantenimiento: 0.5-1 mg/kg/h. Asociar midazolam para reducir alucinaciones', riskLevel: 'low' },
  { name: 'Midazolam', category: 'Inducción', doseKg: '0.05–0.1', doseUnit: 'mg/kg', maxDose: '5 mg IV', route: 'IV / IM / IN', indication: 'Premedicación, sedación procedimental', notes: 'Intranasal: 0.2–0.5 mg/kg. Bucal: 0.2–0.5 mg/kg. Onset IN: 5-10 min', riskLevel: 'low' },
  { name: 'Fentanilo', category: 'Inducción', doseKg: '1–3', doseUnit: 'µg/kg', maxDose: '100 µg', route: 'IV', indication: 'Analgesia intraoperatoria', notes: 'Intranasal: 1-2 µg/kg. Vigilar rigidez torácica a dosis altas', riskLevel: 'medium' },
  { name: 'Succinilcolina', category: 'Relajación', doseKg: '2', doseUnit: 'mg/kg', maxDose: '150 mg', route: 'IV / IM', indication: 'Secuencia rápida de intubación (SRI)', notes: 'IM: 4 mg/kg. Contraindicado en miopatías, hiperpotasemia, quemados >48h', riskLevel: 'high' },
  { name: 'Rocuronio', category: 'Relajación', doseKg: '0.6–1.2', doseUnit: 'mg/kg', maxDose: '100 mg', route: 'IV', indication: 'Relajación NMB / SRI (1.2 mg/kg)', notes: 'SRI: 1.2 mg/kg. Reversión con sugammadex 16 mg/kg si SRI', riskLevel: 'medium' },
  // Reversión
  { name: 'Neostigmina', category: 'Reversión', doseKg: '0.04–0.07', doseUnit: 'mg/kg', maxDose: '2.5 mg', route: 'IV', indication: 'Reversión bloqueo NMB no despolarizante', notes: 'SIEMPRE con atropina 0.02 mg/kg o glicopirrolato 0.01 mg/kg', riskLevel: 'medium' },
  { name: 'Sugammadex', category: 'Reversión', doseKg: '2–4–16', doseUnit: 'mg/kg', maxDose: 'Según nivel', route: 'IV', indication: 'Reversión rocuronio/vecuronio', notes: 'TOF 1-2: 4 mg/kg; TOF 0: 16 mg/kg; Rutina: 2 mg/kg', riskLevel: 'low' },
  { name: 'Flumazenilo', category: 'Reversión', doseKg: '0.01', doseUnit: 'mg/kg', maxDose: '0.2 mg/dosis', route: 'IV', indication: 'Reversión benzodiacepinas', notes: 'Repetir c/1 min hasta máx 1 mg. CI en convulsiones por BZD', riskLevel: 'medium' },
  { name: 'Naloxona', category: 'Reversión', doseKg: '0.01', doseUnit: 'mg/kg', maxDose: '2 mg', route: 'IV/IM/IN', indication: 'Reversión opioides', notes: 'Repetir c/ 2-3 min. Duración 20-40 min < que opioides. Vigilar re-narcotización', riskLevel: 'medium' },
  // Emergencias
  { name: 'Dexametasona', category: 'Emergencias', doseKg: '0.15–0.6', doseUnit: 'mg/kg', maxDose: '10 mg', route: 'IV/IM', indication: 'Laringotraqueitis (croup), edema subglótico, NVPO', notes: 'Para croup: 0.6 mg/kg dosis única. Para NVPO: 0.1-0.15 mg/kg', riskLevel: 'low' },
  { name: 'Salbutamol (NBZ)', category: 'Emergencias', doseKg: '0.15', doseUnit: 'mg/kg', maxDose: '5 mg', route: 'Inhalado', indication: 'Broncoespasmo, laringoespasmo severo', notes: 'Mínimo 1.25 mg. Puede repetirse c/20 min x 3. IV: 5-10 µg/kg en 10 min', riskLevel: 'medium' },
  { name: 'Hidrocortisona', category: 'Emergencias', doseKg: '2–5', doseUnit: 'mg/kg', maxDose: '250 mg', route: 'IV', indication: 'Anafilaxia, insuficiencia suprarrenal, broncoespasmo grave', notes: 'Anafilaxia: 5 mg/kg. Inicio 1-2h. Complementar con adrenalina en anafilaxia', riskLevel: 'medium' },
  { name: 'Glucosa 10%', category: 'Emergencias', doseKg: '2–5', doseUnit: 'mL/kg', maxDose: 'Según glucemia', route: 'IV', indication: 'Hipoglucemia (<45 mg/dL en neonato, <60 en niños)', notes: 'Bolo: 2 mL/kg glucosa al 10% = 0.2 g/kg. Repetir según glucemia', riskLevel: 'medium' },
  { name: 'Diazepam (IV)', category: 'Emergencias', doseKg: '0.2–0.5', doseUnit: 'mg/kg', maxDose: '10 mg', route: 'IV / rectal', indication: 'Crisis convulsiva / estatus epiléptico', notes: 'Rectal: 0.5 mg/kg. Midazolam IN 0.2 mg/kg alternativa. Monitorizar respiración', riskLevel: 'high' },
  { name: 'Dopamina', category: 'Emergencias', doseKg: '5–10', doseUnit: 'µg/kg/min', maxDose: '20 µg/kg/min', route: 'IV infusión', indication: 'Shock, hipotensión refractaria', notes: 'Renal: 1-5 µg/kg/min. Inotrópico: 5-10. Vasopresor: 10-20', riskLevel: 'high' },
];

const drugCategories = [...new Set(emergencyDrugs.map(d => d.category))];

// ─── DISPOSITIVOS PEDIÁTRICOS ─────────────────────────────────────────────────
interface DeviceRow {
  age: string;
  weight: string;
  ettUncuffed: string;
  ettCuffed: string;
  depth: string;
  lmaSize: string;
  maskFace: string;
  blade: string;
  ngt: string;
  foley: string;
  iv: string;
}
const deviceTable: DeviceRow[] = [
  { age: 'Prematuro', weight: '0.5–1.5 kg', ettUncuffed: '2.0–2.5', ettCuffed: '—', depth: '5.5–7', lmaSize: '—', maskFace: '00', blade: 'Miller 0', ngt: '5–6 Fr', foley: '5 Fr', iv: '24G' },
  { age: 'RN término', weight: '2.5–4 kg', ettUncuffed: '3.0–3.5', ettCuffed: '3.0', depth: '9–10', lmaSize: '1', maskFace: '0–1', blade: 'Miller 0', ngt: '6–8 Fr', foley: '6 Fr', iv: '24G' },
  { age: '3–6 meses', weight: '5–7 kg', ettUncuffed: '3.5', ettCuffed: '3.0', depth: '10–11', lmaSize: '1', maskFace: '1', blade: 'Miller 1', ngt: '8 Fr', foley: '6–8 Fr', iv: '24G' },
  { age: '6–12 meses', weight: '7–10 kg', ettUncuffed: '4.0', ettCuffed: '3.5', depth: '11–12', lmaSize: '1.5', maskFace: '1', blade: 'Miller 1', ngt: '8–10 Fr', foley: '8 Fr', iv: '22–24G' },
  { age: '1–2 años', weight: '10–13 kg', ettUncuffed: '4.5', ettCuffed: '3.5–4.0', depth: '12–13', lmaSize: '1.5', maskFace: '2', blade: 'Miller 1–2', ngt: '10 Fr', foley: '8–10 Fr', iv: '22G' },
  { age: '2–4 años', weight: '13–18 kg', ettUncuffed: '4.5–5.0', ettCuffed: '4.0', depth: '13–15', lmaSize: '2', maskFace: '2', blade: 'Miller 2', ngt: '10–12 Fr', foley: '10 Fr', iv: '22G' },
  { age: '4–6 años', weight: '18–23 kg', ettUncuffed: '5.0', ettCuffed: '4.5', depth: '14–16', lmaSize: '2', maskFace: '2–3', blade: 'Mac 2', ngt: '12 Fr', foley: '10–12 Fr', iv: '20–22G' },
  { age: '6–8 años', weight: '23–28 kg', ettUncuffed: '5.5', ettCuffed: '5.0', depth: '15–17', lmaSize: '2.5', maskFace: '3', blade: 'Mac 2–3', ngt: '12–14 Fr', foley: '12 Fr', iv: '20G' },
  { age: '8–10 años', weight: '28–36 kg', ettUncuffed: '6.0', ettCuffed: '5.5', depth: '17–18', lmaSize: '2.5', maskFace: '3', blade: 'Mac 3', ngt: '14 Fr', foley: '12–14 Fr', iv: '20G' },
  { age: '10–12 años', weight: '36–50 kg', ettUncuffed: '6.5', ettCuffed: '6.0', depth: '18–20', lmaSize: '3', maskFace: '3', blade: 'Mac 3', ngt: '14–16 Fr', foley: '14 Fr', iv: '18–20G' },
];

// ─── BLOQUEO CAUDAL ───────────────────────────────────────────────────────────
function calcCaudalBlock(weightKg: number) {
  // Fórmula de Armitage (la más usada)
  const volSacro = +(weightKg * 0.5).toFixed(1);        // L1-S5
  const volLumbar = +(weightKg * 1.0).toFixed(1);       // T10
  const volThoracic = +(weightKg * 1.25).toFixed(1);    // T6
  const maxVol = Math.min(volLumbar, 25);               // máx recomendado 20-25 mL

  // Dosis totales bupivacaína 0.25%
  const maxBupiMgKg = 2.5; // mg/kg sin adrenalina
  const maxBupiMg = +(weightKg * maxBupiMgKg).toFixed(1);
  const maxBupiVol025 = +(maxBupiMg / 2.5).toFixed(1); // 0.25% = 2.5 mg/mL

  // Ropivacaína 0.2%
  const maxRopiMgKg = 3.0;
  const maxRopiMg = +(weightKg * maxRopiMgKg).toFixed(1);
  const maxRopiVol02 = +(maxRopiMg / 2.0).toFixed(1);  // 0.2% = 2.0 mg/mL

  // Adyuvantes
  const clonidineDose = +(weightKg * 1).toFixed(0);     // 1 µg/kg
  const dexaMg = +(weightKg * 0.1).toFixed(2);          // 0.1 mg/kg

  return {
    volSacro,
    volLumbar,
    volThoracic,
    maxVol,
    maxBupiMg,
    maxBupiVol025,
    maxRopiMg,
    maxRopiVol02,
    clonidineDose,
    dexaMg,
  };
}

// ─── COMPONENT ────────────────────────────────────────────────────────────────
export default function Pediatria() {
  const [activeTab, setActiveTab] = useState<PedTab>('peso');
  const [ageInput, setAgeInput] = useState('');
  const [ageUnit, setAgeUnit] = useState<'meses' | 'años'>('años');
  const [weightInput, setWeightInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('RCP');
  const [selectedDrug, setSelectedDrug] = useState<EmergencyDrug | null>(null);
  const [caudalWeight, setCaudalWeight] = useState('');

  const tabs: { id: PedTab; label: string; icon: React.ElementType }[] = [
    { id: 'peso', label: 'Peso', icon: Weight },
    { id: 'vitales', label: 'Vitales', icon: Activity },
    { id: 'medicamentos', label: 'Medicamentos', icon: Syringe },
    { id: 'dispositivos', label: 'Dispositivos', icon: Stethoscope },
    { id: 'caudal', label: 'Caudal', icon: HeartPulse },
  ];

  const ageMo = useMemo(() => {
    const v = parseFloat(ageInput);
    if (isNaN(v) || v <= 0) return null;
    return ageUnit === 'años' ? v * 12 : v;
  }, [ageInput, ageUnit]);

  const ageY = ageMo !== null ? ageMo / 12 : null;
  const weightKg = parseFloat(weightInput);

  const weightEstimates = useMemo(() => {
    if (ageMo === null) return [];
    return calcEstimatedWeight(ageMo);
  }, [ageMo]);

  const vitalsForAge = useMemo(() => {
    if (ageMo === null) return null;
    if (ageMo < 1) return vitalsTable[0];
    if (ageMo < 4) return vitalsTable[1];
    if (ageMo < 12) return vitalsTable[2];
    const ageYr = ageMo / 12;
    if (ageYr < 2) return vitalsTable[3];
    if (ageYr < 6) return vitalsTable[4];
    if (ageYr < 12) return vitalsTable[5];
    return vitalsTable[6];
  }, [ageMo]);

  const filteredDrugs = emergencyDrugs.filter(d => d.category === selectedCategory);

  const caudalResult = useMemo(() => {
    const w = parseFloat(caudalWeight);
    if (isNaN(w) || w <= 0) return null;
    return calcCaudalBlock(w);
  }, [caudalWeight]);

  function getRiskBadgeClass(risk: RiskLevel) {
    if (risk === 'low') return 'bg-success-muted text-success border-success/30';
    if (risk === 'medium') return 'bg-warning-muted text-warning border-warning/30';
    return 'bg-destructive/10 text-destructive border-destructive/30';
  }

  function checkVital(val: number, min: number, max: number): RiskLevel {
    if (val >= min && val <= max) return 'low';
    if (val < min * 0.85 || val > max * 1.15) return 'high';
    return 'medium';
  }

  return (
    <Layout>
      <div className="space-y-5">
        {/* Header */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-full">
            <Baby className="w-4 h-4" />
            <span className="text-sm font-semibold">Pediatría</span>
          </div>
          <p className="text-muted-foreground text-sm">Cálculos y referencias pediátricas en anestesia</p>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-5 gap-1 bg-muted p-1 rounded-xl">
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
                <Icon className="w-3.5 h-3.5" />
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

            {/* ═══ TAB: PESO ESTIMADO ═══════════════════════════════ */}
            {activeTab === 'peso' && (
              <div className="space-y-4">
                <Card className="p-4 bg-info-muted border-info/30">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-info mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-info-foreground">
                      Estimación del peso cuando no es posible pesarlo directamente. Útil en urgencias. Usar cinta de Broselow como alternativa.
                    </p>
                  </div>
                </Card>

                <Card className="p-4 space-y-4">
                  <p className="font-semibold text-foreground">Edad del paciente</p>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <Input
                        type="number"
                        value={ageInput}
                        onChange={e => setAgeInput(e.target.value)}
                        placeholder="Ej: 3"
                        className="text-lg h-12 font-mono"
                        min={0}
                      />
                    </div>
                    <div className="flex rounded-lg border border-border overflow-hidden">
                      {(['meses', 'años'] as const).map((u) => (
                        <button
                          key={u}
                          onClick={() => setAgeUnit(u)}
                          className={cn(
                            'px-3 py-2 text-sm font-medium transition-colors',
                            ageUnit === u ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted'
                          )}
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  </div>

                  {ageMo !== null && ageY !== null && (
                    <div className="space-y-1 text-xs text-muted-foreground bg-muted px-3 py-2 rounded-lg">
                      <span>Equivalencia: {ageMo.toFixed(0)} meses / {ageY.toFixed(1)} años</span>
                      {ageY >= 1 && (
                        <span className="ml-3">PAS mínima aceptable (PALS): <strong className="text-foreground">{minSBPByAge(ageY)} mmHg</strong></span>
                      )}
                    </div>
                  )}
                </Card>

                {weightEstimates.length > 0 && (
                  <div className="space-y-3">
                    {weightEstimates.map((est, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <Card className="p-4 flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">{est.method}</p>
                            <p className="text-xs font-mono text-muted-foreground/70 mt-0.5">{est.formula}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-3xl font-mono font-black text-primary">{est.weight}</p>
                            <p className="text-xs text-muted-foreground">kg estimados</p>
                          </div>
                        </Card>
                      </motion.div>
                    ))}

                    <Card className="p-4 bg-warning-muted border-warning/30">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-warning mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-warning-foreground space-y-1">
                          <p className="font-semibold">Fórmulas rápidas a recordar</p>
                          <p>• 3–12 meses: (edad meses + 9) / 2</p>
                          <p>• 1–5 años: (edad años + 4) × 2</p>
                          <p>• 5–12 años: (edad años × 3) + 7</p>
                          <p>• General: (edad años × 2) + 8</p>
                        </div>
                      </div>
                    </Card>
                  </div>
                )}
              </div>
            )}

            {/* ═══ TAB: SIGNOS VITALES ══════════════════════════════ */}
            {activeTab === 'vitales' && (
              <div className="space-y-4">
                {/* Verificador interactivo */}
                <Card className="p-4 space-y-3">
                  <p className="font-semibold text-foreground">Verificar valores del paciente</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">Edad</Label>
                      <div className="flex gap-1 mt-1">
                        <Input type="number" value={ageInput} onChange={e => setAgeInput(e.target.value)} placeholder="0" className="h-10 text-sm font-mono" />
                        <select
                          value={ageUnit}
                          onChange={e => setAgeUnit(e.target.value as 'meses' | 'años')}
                          className="px-2 rounded-md border border-input bg-background text-sm"
                        >
                          <option value="meses">m</option>
                          <option value="años">a</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Peso (kg)</Label>
                      <Input type="number" value={weightInput} onChange={e => setWeightInput(e.target.value)} placeholder="10" className="h-10 mt-1 text-sm font-mono" />
                    </div>
                  </div>

                  {vitalsForAge && (
                    <div className="mt-2 px-3 py-2 bg-muted rounded-lg text-xs text-muted-foreground">
                      Grupo: <strong className="text-foreground">{vitalsForAge.age}</strong> ({vitalsForAge.ageGroup})
                      {ageY !== null && ageY >= 1 && (
                        <span className="ml-2">PAS mín. PALS: <strong className="text-foreground">{minSBPByAge(ageY)} mmHg</strong></span>
                      )}
                    </div>
                  )}
                </Card>

                {/* Tabla completa */}
                <Card className="overflow-hidden">
                  <div className="px-4 py-3 bg-primary text-primary-foreground">
                    <p className="font-bold text-sm">Valores Normales por Grupo Etario</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-border bg-muted">
                          <th className="text-left px-3 py-2 font-semibold text-muted-foreground">Grupo</th>
                          <th className="text-center px-2 py-2 font-semibold text-muted-foreground">FC (lpm)</th>
                          <th className="text-center px-2 py-2 font-semibold text-muted-foreground">FR (rpm)</th>
                          <th className="text-center px-2 py-2 font-semibold text-muted-foreground">PAS (mmHg)</th>
                          <th className="text-center px-2 py-2 font-semibold text-muted-foreground">SpO₂</th>
                        </tr>
                      </thead>
                      <tbody>
                        {vitalsTable.map((row, i) => {
                          const isCurrentGroup = vitalsForAge?.age === row.age;
                          return (
                            <tr key={i} className={cn(
                              'border-b border-border/50 transition-colors',
                              isCurrentGroup ? 'bg-primary/10 font-semibold' : i % 2 === 0 ? 'bg-card' : 'bg-muted/30'
                            )}>
                              <td className="px-3 py-2.5">
                                <p className="font-medium text-foreground">{row.age}</p>
                                <p className="text-muted-foreground text-xs">{row.ageGroup}</p>
                              </td>
                              <td className="px-2 py-2.5 text-center font-mono text-foreground">{row.hrMin}–{row.hrMax}</td>
                              <td className="px-2 py-2.5 text-center font-mono text-foreground">{row.rrMin}–{row.rrMax}</td>
                              <td className="px-2 py-2.5 text-center font-mono text-foreground">{row.sbpMin}–{row.sbpMax}</td>
                              <td className="px-2 py-2.5 text-center text-success font-medium">{row.spo2}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Card>

                {/* Verificador numérico */}
                {vitalsForAge && (
                  <Card className="p-4 space-y-3">
                    <p className="font-semibold text-sm text-foreground">Ingresa valores actuales para verificar</p>
                    {[
                      { label: 'FC (lpm)', min: vitalsForAge.hrMin, max: vitalsForAge.hrMax },
                      { label: 'FR (rpm)', min: vitalsForAge.rrMin, max: vitalsForAge.rrMax },
                      { label: 'PAS (mmHg)', min: vitalsForAge.sbpMin, max: vitalsForAge.sbpMax },
                    ].map((v) => {
                      const [localVal, setLocalVal] = useState('');
                      const numVal = parseFloat(localVal);
                      const risk = !isNaN(numVal) ? checkVital(numVal, v.min, v.max) : null;
                      return (
                        <div key={v.label} className="flex items-center gap-3">
                          <div className="w-24 flex-shrink-0">
                            <Label className="text-xs text-muted-foreground">{v.label}</Label>
                            <Input
                              type="number"
                              value={localVal}
                              onChange={e => setLocalVal(e.target.value)}
                              placeholder={`${v.min}-${v.max}`}
                              className="h-9 mt-0.5 text-sm font-mono"
                            />
                          </div>
                          <div className="flex-1 mt-4">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">Rango: {v.min}–{v.max}</span>
                              {risk && (
                                <Badge className={cn('text-xs', getRiskBadgeClass(risk))}>
                                  {risk === 'low' ? '✓ Normal' : risk === 'medium' ? '⚠ Límite' : '✗ Anormal'}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </Card>
                )}
              </div>
            )}

            {/* ═══ TAB: MEDICAMENTOS ════════════════════════════════ */}
            {activeTab === 'medicamentos' && (
              <div className="space-y-4">
                <Card className="p-4 space-y-3">
                  <Label className="text-sm font-semibold text-foreground">Peso del paciente (kg)</Label>
                  <Input
                    type="number"
                    value={weightInput}
                    onChange={e => setWeightInput(e.target.value)}
                    placeholder="Ej: 20"
                    className="text-xl h-14 font-mono text-center"
                  />
                  {!isNaN(weightKg) && weightKg > 0 && (
                    <p className="text-xs text-muted-foreground text-center">
                      Dosis calculadas para <strong className="text-foreground">{weightKg} kg</strong>
                    </p>
                  )}
                </Card>

                {/* Category selector */}
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {drugCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => { setSelectedCategory(cat); setSelectedDrug(null); }}
                      className={cn(
                        'flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                        selectedCategory === cat
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-card text-muted-foreground border-border hover:border-primary/40'
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Drug list */}
                <div className="space-y-2">
                  {filteredDrugs.map((drug) => {
                    const doseMin = parseFloat(drug.doseKg.split('–')[0]) || parseFloat(drug.doseKg);
                    const doseMax = parseFloat(drug.doseKg.split('–')[1] || drug.doseKg.split('–')[0]);
                    const calcMin = !isNaN(weightKg) && weightKg > 0 ? +(doseMin * weightKg).toFixed(2) : null;
                    const calcMax = !isNaN(weightKg) && weightKg > 0 ? +(doseMax * weightKg).toFixed(2) : null;

                    return (
                      <Card
                        key={drug.name}
                        className={cn(
                          'p-4 cursor-pointer border-2 transition-all duration-150',
                          selectedDrug?.name === drug.name ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'
                        )}
                        onClick={() => setSelectedDrug(selectedDrug?.name === drug.name ? null : drug)}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-bold text-sm text-foreground">{drug.name}</p>
                              <Badge className={cn('text-xs', getRiskBadgeClass(drug.riskLevel))}>
                                {drug.riskLevel === 'high' ? '⚠ Alto riesgo' : drug.riskLevel === 'medium' ? 'Moderado' : 'Bajo riesgo'}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">{drug.indication}</p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="font-mono font-bold text-primary text-sm">{drug.doseKg}</p>
                            <p className="text-xs text-muted-foreground">{drug.doseUnit}</p>
                          </div>
                        </div>

                        {/* Calculated dose */}
                        {calcMin !== null && (
                          <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">Dosis para {weightKg} kg:</span>
                            <span className="font-mono font-black text-lg text-primary">
                              {calcMin === calcMax ? calcMin : `${calcMin}–${calcMax}`}
                              <span className="text-sm text-muted-foreground ml-1">{drug.doseUnit.includes('µg') ? 'µg' : drug.doseUnit.includes('mEq') ? 'mEq' : drug.doseUnit.includes('mL') ? 'mL' : 'mg'}</span>
                            </span>
                          </div>
                        )}

                        {/* Expanded notes */}
                        <AnimatePresence>
                          {selectedDrug?.name === drug.name && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-3 pt-3 border-t border-primary/20 space-y-2">
                                <div className="flex items-start gap-2 bg-info-muted rounded-lg p-2.5">
                                  <Info className="w-3.5 h-3.5 text-info mt-0.5 flex-shrink-0" />
                                  <p className="text-xs text-info-foreground">{drug.notes}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                  <div className="bg-muted rounded-lg p-2">
                                    <p className="text-muted-foreground">Vía</p>
                                    <p className="font-semibold text-foreground">{drug.route}</p>
                                  </div>
                                  <div className="bg-muted rounded-lg p-2">
                                    <p className="text-muted-foreground">Dosis máx.</p>
                                    <p className="font-semibold text-foreground">{drug.maxDose}</p>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ═══ TAB: DISPOSITIVOS ═══════════════════════════════ */}
            {activeTab === 'dispositivos' && (
              <div className="space-y-4">
                <Card className="p-4 bg-info-muted border-info/30">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-info mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-info-foreground space-y-1">
                      <p className="font-semibold">Fórmulas Pediátricas</p>
                      <p>• ETT sin cuff: (edad/4) + 4</p>
                      <p>• ETT con cuff: (edad/4) + 3.5</p>
                      <p>• Profundidad labial: DI × 3 cm  ó  (edad/2) + 12</p>
                      <p>• SNG: (edad/2) + 12 cm</p>
                    </div>
                  </div>
                </Card>

                <Card className="overflow-hidden">
                  <div className="px-4 py-3 bg-primary text-primary-foreground">
                    <p className="font-bold text-sm">Dispositivos por Edad / Peso</p>
                    <p className="text-xs text-primary-foreground/70">DI mm · LMA nº · Hoja laringoscopio · SNG Fr</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-border bg-muted">
                          <th className="text-left px-3 py-2 font-semibold text-muted-foreground whitespace-nowrap">Edad</th>
                          <th className="text-center px-1 py-2 font-semibold text-muted-foreground">Peso</th>
                          <th className="text-center px-1 py-2 font-semibold text-primary">ETT s/cuff</th>
                          <th className="text-center px-1 py-2 font-semibold text-info">ETT c/cuff</th>
                          <th className="text-center px-1 py-2 font-semibold text-muted-foreground">Prof.</th>
                          <th className="text-center px-1 py-2 font-semibold text-warning">LMA</th>
                          <th className="text-center px-1 py-2 font-semibold text-muted-foreground">Hoja</th>
                          <th className="text-center px-1 py-2 font-semibold text-muted-foreground">SNG</th>
                          <th className="text-center px-1 py-2 font-semibold text-muted-foreground">IV</th>
                        </tr>
                      </thead>
                      <tbody>
                        {deviceTable.map((row, i) => (
                          <tr key={i} className={cn('border-b border-border/50', i % 2 === 0 ? 'bg-card' : 'bg-muted/30')}>
                            <td className="px-3 py-2.5 font-medium text-foreground whitespace-nowrap">{row.age}</td>
                            <td className="px-1 py-2.5 text-center text-muted-foreground whitespace-nowrap">{row.weight}</td>
                            <td className="px-1 py-2.5 text-center font-mono font-bold text-primary">{row.ettUncuffed}</td>
                            <td className="px-1 py-2.5 text-center font-mono font-semibold text-info">{row.ettCuffed}</td>
                            <td className="px-1 py-2.5 text-center font-mono text-foreground">{row.depth}</td>
                            <td className="px-1 py-2.5 text-center font-mono text-warning">{row.lmaSize}</td>
                            <td className="px-1 py-2.5 text-center text-muted-foreground whitespace-nowrap">{row.blade}</td>
                            <td className="px-1 py-2.5 text-center font-mono text-muted-foreground">{row.ngt}</td>
                            <td className="px-1 py-2.5 text-center font-mono text-muted-foreground">{row.iv}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>

                <Card className="p-4 bg-warning-muted border-warning/30">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-warning mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-warning-foreground space-y-1">
                      <p className="font-semibold">Consideraciones clave</p>
                      <p>• &lt;8 años: preferir ETT sin cuff para proteger subglótico</p>
                      <p>• Si usa cuff: inflarlo hasta fuga a ≥20 cmH₂O, no más de 25</p>
                      <p>• Confirmar posición: capnografía + auscultación bilateral</p>
                      <p>• Mascarilla facial: cubrir nariz y boca sin comprimir ojos</p>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {/* ═══ TAB: BLOQUEO CAUDAL ══════════════════════════════ */}
            {activeTab === 'caudal' && (
              <div className="space-y-4">
                <Card className="p-4 bg-info-muted border-info/30">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-info mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-info-foreground space-y-1">
                      <p className="font-semibold">Bloqueo Caudal Pediátrico</p>
                      <p>Técnica de elección en anestesia regional pediátrica para cirugía infraumbilical. Abordaje hiato sacro.</p>
                      <p className="mt-1">Fórmula de Armitage (Bupivacaína 0.25%):</p>
                      <p>• Sacro (S1–S5): <strong>0.5 mL/kg</strong></p>
                      <p>• Torácico bajo / lumbar (T10–L): <strong>1.0 mL/kg</strong></p>
                      <p>• Torácico medio (T6): <strong>1.25 mL/kg</strong></p>
                    </div>
                  </div>
                </Card>

                <Card className="p-4 space-y-3">
                  <Label className="text-sm font-semibold text-foreground">Peso del paciente (kg)</Label>
                  <Input
                    type="number"
                    value={caudalWeight}
                    onChange={e => setCaudalWeight(e.target.value)}
                    placeholder="Ej: 15"
                    className="text-xl h-14 font-mono text-center"
                  />
                </Card>

                {caudalResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    {/* Volúmenes por nivel */}
                    <Card className="p-4 space-y-3">
                      <p className="font-bold text-foreground">Volúmenes Armitage</p>
                      {[
                        { label: 'Sacro (S1–S5)', vol: caudalResult.volSacro, color: 'text-success', bg: 'bg-success-muted', border: 'border-success/30' },
                        { label: 'Torácico bajo / Lumbar (T10)', vol: caudalResult.volLumbar, color: 'text-warning', bg: 'bg-warning-muted', border: 'border-warning/30' },
                        { label: 'Torácico medio (T6)', vol: caudalResult.volThoracic, color: 'text-destructive', bg: 'bg-destructive/10', border: 'border-destructive/30' },
                      ].map((row) => (
                        <div key={row.label} className={cn('flex items-center justify-between px-4 py-3 rounded-xl border-2', row.bg, row.border)}>
                          <div>
                            <p className="text-sm font-semibold text-foreground">{row.label}</p>
                            <p className="text-xs text-muted-foreground">Bupivacaína 0.25%</p>
                          </div>
                          <div className="text-right">
                            <p className={cn('text-3xl font-mono font-black', row.color)}>
                              {row.vol}
                              <span className="text-base font-normal text-muted-foreground ml-1">mL</span>
                            </p>
                          </div>
                        </div>
                      ))}
                      <p className="text-xs text-muted-foreground text-center">Volumen máximo recomendado: <strong className="text-foreground">20–25 mL</strong></p>
                    </Card>

                    {/* Dosis máximas por anestésico */}
                    <Card className="p-4 space-y-3">
                      <p className="font-bold text-foreground">Dosis Máximas de Anestésico Local</p>
                      <div className="space-y-2">
                        {[
                          {
                            drug: 'Bupivacaína 0.25%',
                            mgKg: '2.5 mg/kg (sin epi)',
                            totalMg: caudalResult.maxBupiMg,
                            vol: caudalResult.maxBupiVol025,
                            unit: 'mL',
                            note: 'Con adrenalina: hasta 3 mg/kg',
                            color: 'text-primary',
                          },
                          {
                            drug: 'Ropivacaína 0.2%',
                            mgKg: '3.0 mg/kg',
                            totalMg: caudalResult.maxRopiMg,
                            vol: caudalResult.maxRopiVol02,
                            unit: 'mL',
                            note: 'Menor cardiotoxicidad que bupi',
                            color: 'text-info',
                          },
                        ].map((a) => (
                          <div key={a.drug} className="bg-muted rounded-xl p-3 space-y-2">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-semibold text-sm text-foreground">{a.drug}</p>
                                <p className="text-xs text-muted-foreground">{a.mgKg}</p>
                              </div>
                              <div className="text-right">
                                <p className={cn('text-2xl font-mono font-black', a.color)}>{a.vol} <span className="text-sm text-muted-foreground">mL</span></p>
                                <p className="text-xs text-muted-foreground">{a.totalMg} mg total</p>
                              </div>
                            </div>
                            <p className="text-xs text-info-foreground bg-info-muted px-2 py-1 rounded-lg">{a.note}</p>
                          </div>
                        ))}
                      </div>
                    </Card>

                    {/* Adyuvantes */}
                    <Card className="p-4 space-y-3">
                      <p className="font-bold text-foreground">Adyuvantes (opcionales)</p>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { name: 'Clonidina', dose: `${caudalResult.clonidineDose} µg`, note: '1 µg/kg — prolonga 4–6 h' },
                          { name: 'Dexametasona', dose: `${caudalResult.dexaMg} mg`, note: '0.1 mg/kg — prolonga hasta 12 h' },
                          { name: 'Morfina', dose: `${(parseFloat(caudalWeight) * 0.03).toFixed(2)} mg`, note: '30 µg/kg — analgesia 12–24 h UCI' },
                          { name: 'Adrenalina', dose: '1:200,000', note: '5 µg/kg — marca intravascular' },
                        ].map((adj) => (
                          <div key={adj.name} className="bg-muted rounded-xl p-3">
                            <p className="font-semibold text-xs text-foreground">{adj.name}</p>
                            <p className="font-mono font-bold text-warning text-lg">{adj.dose}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{adj.note}</p>
                          </div>
                        ))}
                      </div>
                    </Card>

                    {/* Advertencias */}
                    <Card className="p-4 bg-destructive/10 border-destructive/30">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-destructive space-y-1">
                          <p className="font-semibold">Contraindicaciones y precauciones</p>
                          <p>• Infección local, sepsis no controlada, coagulopatía</p>
                          <p>• Espina bífida, pilonidal, anomalías sacras</p>
                          <p>• Siempre aspirar antes de inyectar (test negativo)</p>
                          <p>• Dosis prueba: adrenalina 1:200,000 → vigilar FC</p>
                          <p>• Morfina caudal: solo en UCI con monitorización 12–24 h</p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                )}
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>
    </Layout>
  );
}
