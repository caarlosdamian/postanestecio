import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { CalculatorCard, ResultBadge } from '@/components/CalculatorCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Wind, Eye, Ruler, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { RiskLevel } from '@/lib/index';

interface MallampatiFinding {
  grade: number;
  visible: string;
  description: string;
  difficulty: RiskLevel;
}

interface CormackGrade {
  grade: number;
  view: string;
  description: string;
  difficulty: RiskLevel;
}

interface LemonChecklist {
  lookExternal: {
    facialTrauma: boolean;
    beardMoustache: boolean;
    largeIncisors: boolean;
    obesity: boolean;
    pregnancy: boolean;
    limitedMouthOpening: boolean;
  };
  evaluate332: {
    mouthOpening: boolean;
    hyoidMental: boolean;
    thyromental: boolean;
  };
  mallampati: number;
  obstruction: boolean;
  neckMobility: boolean;
}

const MALLAMPATI_GRADES: MallampatiFinding[] = [
  {
    grade: 1,
    visible: 'Fauces, úvula y paladar blando completo',
    description: 'Visualización completa de estructuras',
    difficulty: 'low',
  },
  {
    grade: 2,
    visible: 'Úvula parcial y paladar blando',
    description: 'Úvula parcialmente visible',
    difficulty: 'low',
  },
  {
    grade: 3,
    visible: 'Solo base de úvula y paladar blando',
    description: 'Úvula no visible',
    difficulty: 'medium',
  },
  {
    grade: 4,
    visible: 'Solo paladar duro',
    description: 'Paladar blando no visible',
    difficulty: 'high',
  },
];

const CORMACK_GRADES: CormackGrade[] = [
  {
    grade: 1,
    view: 'Cuerdas vocales completas',
    description: 'Visualización completa de glotis',
    difficulty: 'low',
  },
  {
    grade: 2,
    view: 'Parte posterior de cuerdas vocales',
    description: 'Visualización parcial de glotis',
    difficulty: 'low',
  },
  {
    grade: 3,
    view: 'Solo epiglotis',
    description: 'Cuerdas vocales no visibles',
    difficulty: 'high',
  },
  {
    grade: 4,
    view: 'Nada visible',
    description: 'Ni epiglotis visible',
    difficulty: 'high',
  },
];

const getRiskColor = (risk: RiskLevel): string => {
  switch (risk) {
    case 'low':
      return 'text-success';
    case 'medium':
      return 'text-warning';
    case 'high':
      return 'text-destructive';
    default:
      return 'text-muted-foreground';
  }
};

const getRiskBgColor = (risk: RiskLevel): string => {
  switch (risk) {
    case 'low':
      return 'bg-success-muted border-success/30';
    case 'medium':
      return 'bg-warning-muted border-warning/30';
    case 'high':
      return 'bg-destructive/10 border-destructive/30';
    default:
      return 'bg-muted';
  }
};

export default function ViaAerea() {
  const [selectedMallampati, setSelectedMallampati] = useState<number | null>(null);
  const [selectedCormack, setSelectedCormack] = useState<number | null>(null);
  const [patilDistance, setPatilDistance] = useState<string>('');
  const [lemonChecklist, setLemonChecklist] = useState<LemonChecklist>({
    lookExternal: {
      facialTrauma: false,
      beardMoustache: false,
      largeIncisors: false,
      obesity: false,
      pregnancy: false,
      limitedMouthOpening: false,
    },
    evaluate332: {
      mouthOpening: true,
      hyoidMental: true,
      thyromental: true,
    },
    mallampati: 1,
    obstruction: false,
    neckMobility: true,
  });

  const calculateLemonScore = (): number => {
    let score = 0;
    const lookCount = Object.values(lemonChecklist.lookExternal).filter(Boolean).length;
    if (lookCount > 0) score += 1;
    const evaluateCount = Object.values(lemonChecklist.evaluate332).filter((v) => !v).length;
    if (evaluateCount > 0) score += 1;
    if (lemonChecklist.mallampati >= 3) score += 1;
    if (lemonChecklist.obstruction) score += 1;
    if (!lemonChecklist.neckMobility) score += 1;
    return score;
  };

  const getLemonDifficulty = (score: number): { level: RiskLevel; text: string } => {
    if (score === 0) return { level: 'low', text: 'Vía aérea fácil' };
    if (score <= 2) return { level: 'medium', text: 'Vía aérea moderadamente difícil' };
    return { level: 'high', text: 'Vía aérea difícil' };
  };

  const getPatilClass = (distance: number): { class: number; difficulty: RiskLevel; text: string } => {
    if (distance > 6.5) return { class: 1, difficulty: 'low', text: 'Intubación fácil' };
    if (distance >= 6 && distance <= 6.5) return { class: 2, difficulty: 'medium', text: 'Intubación moderada' };
    return { class: 3, difficulty: 'high', text: 'Intubación difícil' };
  };

  const getOverallAssessment = (): { risk: RiskLevel; summary: string } => {
    const risks: RiskLevel[] = [];
    if (selectedMallampati) {
      risks.push(MALLAMPATI_GRADES[selectedMallampati - 1].difficulty);
    }
    if (selectedCormack) {
      risks.push(CORMACK_GRADES[selectedCormack - 1].difficulty);
    }
    const lemonScore = calculateLemonScore();
    risks.push(getLemonDifficulty(lemonScore).level);
    if (patilDistance) {
      const distance = parseFloat(patilDistance);
      if (!isNaN(distance)) {
        risks.push(getPatilClass(distance).difficulty);
      }
    }

    const highCount = risks.filter((r) => r === 'high').length;
    const mediumCount = risks.filter((r) => r === 'medium').length;

    if (highCount >= 2) {
      return { risk: 'high', summary: 'Vía aérea difícil probable. Considerar plan alternativo y equipo especializado.' };
    }
    if (highCount === 1 || mediumCount >= 2) {
      return { risk: 'medium', summary: 'Vía aérea potencialmente difícil. Preparar equipo de respaldo.' };
    }
    return { risk: 'low', summary: 'Vía aérea sin dificultad anticipada. Manejo estándar.' };
  };

  const lemonScore = calculateLemonScore();
  const lemonDifficulty = getLemonDifficulty(lemonScore);
  const patilResult = patilDistance ? getPatilClass(parseFloat(patilDistance)) : null;
  const overallAssessment = getOverallAssessment();

  return (
    <Layout>
      <div className="space-y-6 pb-24">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Evaluación Vía Aérea</h1>
          <p className="text-muted-foreground">Escalas de predicción de vía aérea difícil</p>
        </div>

        <Tabs defaultValue="mallampati" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="mallampati">Mallampati</TabsTrigger>
            <TabsTrigger value="cormack">Cormack</TabsTrigger>
            <TabsTrigger value="lemon">LEMON</TabsTrigger>
            <TabsTrigger value="patil">Patil-Aldreti</TabsTrigger>
          </TabsList>

          <TabsContent value="mallampati" className="space-y-4">
            <CalculatorCard title="Clasificación de Mallampati" icon={Eye} description="Evaluación de apertura oral y visualización faríngea">
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3">
                  {MALLAMPATI_GRADES.map((grade) => (
                    <motion.div
                      key={grade.grade}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedMallampati(grade.grade)}
                      className={`cursor-pointer rounded-xl border-2 p-4 transition-all ${
                        selectedMallampati === grade.grade
                          ? `${getRiskBgColor(grade.difficulty)} border-current`
                          : 'border-border bg-card hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="font-mono">
                              Grado {grade.grade}
                            </Badge>
                            <Badge className={getRiskColor(grade.difficulty)}>
                              {grade.difficulty === 'low' ? 'Fácil' : grade.difficulty === 'medium' ? 'Moderado' : 'Difícil'}
                            </Badge>
                          </div>
                          <p className="font-semibold text-foreground mb-1">{grade.visible}</p>
                          <p className="text-sm text-muted-foreground">{grade.description}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <AnimatePresence>
                  {selectedMallampati && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="mt-6">
                      <Card className="p-4 bg-primary/5 border-primary/20">
                        <h3 className="font-semibold text-foreground mb-2">Resultado Seleccionado</h3>
                        <ResultBadge
                          label="Mallampati"
                          value={`Grado ${selectedMallampati}`}
                          riskLevel={MALLAMPATI_GRADES[selectedMallampati - 1].difficulty}
                        />
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </CalculatorCard>
          </TabsContent>

          <TabsContent value="cormack" className="space-y-4">
            <CalculatorCard title="Clasificación de Cormack-Lehane" icon={Eye} description="Visualización laringoscópica durante intubación">
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3">
                  {CORMACK_GRADES.map((grade) => (
                    <motion.div
                      key={grade.grade}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedCormack(grade.grade)}
                      className={`cursor-pointer rounded-xl border-2 p-4 transition-all ${
                        selectedCormack === grade.grade
                          ? `${getRiskBgColor(grade.difficulty)} border-current`
                          : 'border-border bg-card hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="font-mono">
                              Grado {grade.grade}
                            </Badge>
                            <Badge className={getRiskColor(grade.difficulty)}>
                              {grade.difficulty === 'low' ? 'Fácil' : grade.difficulty === 'medium' ? 'Moderado' : 'Difícil'}
                            </Badge>
                          </div>
                          <p className="font-semibold text-foreground mb-1">{grade.view}</p>
                          <p className="text-sm text-muted-foreground">{grade.description}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <AnimatePresence>
                  {selectedCormack && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="mt-6">
                      <Card className="p-4 bg-primary/5 border-primary/20">
                        <h3 className="font-semibold text-foreground mb-2">Resultado Seleccionado</h3>
                        <ResultBadge
                          label="Cormack-Lehane"
                          value={`Grado ${selectedCormack}`}
                          riskLevel={CORMACK_GRADES[selectedCormack - 1].difficulty}
                        />
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </CalculatorCard>
          </TabsContent>

          <TabsContent value="lemon" className="space-y-4">
            <CalculatorCard title="Escala LEMON" icon={AlertTriangle} description="Evaluación sistemática de vía aérea difícil">
              <div className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">L - Look Externally (Evaluación Externa)</h3>
                    <div className="space-y-2">
                      {[
                        { key: 'facialTrauma', label: 'Trauma facial' },
                        { key: 'beardMoustache', label: 'Barba/bigote prominente' },
                        { key: 'largeIncisors', label: 'Incisivos grandes' },
                        { key: 'obesity', label: 'Obesidad' },
                        { key: 'pregnancy', label: 'Embarazo' },
                        { key: 'limitedMouthOpening', label: 'Apertura oral limitada' },
                      ].map((item) => (
                        <div key={item.key} className="flex items-center space-x-2">
                          <Checkbox
                            id={item.key}
                            checked={lemonChecklist.lookExternal[item.key as keyof typeof lemonChecklist.lookExternal]}
                            onCheckedChange={(checked) =>
                              setLemonChecklist({
                                ...lemonChecklist,
                                lookExternal: {
                                  ...lemonChecklist.lookExternal,
                                  [item.key]: checked,
                                },
                              })
                            }
                          />
                          <Label htmlFor={item.key} className="text-sm font-normal cursor-pointer">
                            {item.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground mb-3">E - Evaluate 3-3-2 Rule</h3>
                    <div className="space-y-2">
                      {[
                        { key: 'mouthOpening', label: 'Apertura oral ≥3 dedos' },
                        { key: 'hyoidMental', label: 'Distancia hioides-mentoniana ≥3 dedos' },
                        { key: 'thyromental', label: 'Distancia tiromentoniana ≥2 dedos' },
                      ].map((item) => (
                        <div key={item.key} className="flex items-center space-x-2">
                          <Checkbox
                            id={item.key}
                            checked={lemonChecklist.evaluate332[item.key as keyof typeof lemonChecklist.evaluate332]}
                            onCheckedChange={(checked) =>
                              setLemonChecklist({
                                ...lemonChecklist,
                                evaluate332: {
                                  ...lemonChecklist.evaluate332,
                                  [item.key]: checked,
                                },
                              })
                            }
                          />
                          <Label htmlFor={item.key} className="text-sm font-normal cursor-pointer">
                            {item.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground mb-3">M - Mallampati</h3>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4].map((grade) => (
                        <button
                          key={grade}
                          onClick={() => setLemonChecklist({ ...lemonChecklist, mallampati: grade })}
                          className={`flex-1 py-2 px-3 rounded-lg border-2 transition-all ${
                            lemonChecklist.mallampati === grade
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-card border-border hover:border-primary/50'
                          }`}
                        >
                          Grado {grade}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground mb-3">O - Obstruction</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setLemonChecklist({ ...lemonChecklist, obstruction: false })}
                        className={`flex-1 py-2 px-3 rounded-lg border-2 transition-all ${
                          !lemonChecklist.obstruction
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card border-border hover:border-primary/50'
                        }`}
                      >
                        No
                      </button>
                      <button
                        onClick={() => setLemonChecklist({ ...lemonChecklist, obstruction: true })}
                        className={`flex-1 py-2 px-3 rounded-lg border-2 transition-all ${
                          lemonChecklist.obstruction
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card border-border hover:border-primary/50'
                        }`}
                      >
                        Sí
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground mb-3">N - Neck Mobility</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setLemonChecklist({ ...lemonChecklist, neckMobility: true })}
                        className={`flex-1 py-2 px-3 rounded-lg border-2 transition-all ${
                          lemonChecklist.neckMobility
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card border-border hover:border-primary/50'
                        }`}
                      >
                        Normal
                      </button>
                      <button
                        onClick={() => setLemonChecklist({ ...lemonChecklist, neckMobility: false })}
                        className={`flex-1 py-2 px-3 rounded-lg border-2 transition-all ${
                          !lemonChecklist.neckMobility
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card border-border hover:border-primary/50'
                        }`}
                      >
                        Limitada
                      </button>
                    </div>
                  </div>
                </div>

                <Card className={`p-4 ${getRiskBgColor(lemonDifficulty.level)} border-2`}>
                  <h3 className="font-semibold text-foreground mb-3">Resultado LEMON</h3>
                  <div className="space-y-2">
                    <ResultBadge label="Puntuación" value={lemonScore} unit="/5" riskLevel={lemonDifficulty.level} />
                    <p className={`text-sm font-medium ${getRiskColor(lemonDifficulty.level)}`}>{lemonDifficulty.text}</p>
                  </div>
                </Card>
              </div>
            </CalculatorCard>
          </TabsContent>

          <TabsContent value="patil" className="space-y-4">
            <CalculatorCard title="Test de Patil-Aldreti" icon={Ruler} description="Distancia tiromentoniana (cm)">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="patil-distance">Distancia Tiromentoniana</Label>
                  <div className="flex gap-2">
                    <Input
                      id="patil-distance"
                      type="number"
                      step="0.1"
                      min="0"
                      max="15"
                      value={patilDistance}
                      onChange={(e) => setPatilDistance(e.target.value)}
                      placeholder="Ej: 6.5"
                      className="text-lg"
                    />
                    <div className="flex items-center px-3 bg-muted rounded-lg">
                      <span className="text-sm font-medium text-muted-foreground">cm</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">Distancia desde cartílago tiroides hasta mentón con cuello en extensión</p>
                </div>

                <AnimatePresence>
                  {patilResult && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                      <Card className={`p-4 ${getRiskBgColor(patilResult.difficulty)} border-2`}>
                        <h3 className="font-semibold text-foreground mb-3">Resultado</h3>
                        <div className="space-y-2">
                          <ResultBadge label="Clase" value={patilResult.class} riskLevel={patilResult.difficulty} />
                          <p className={`text-sm font-medium ${getRiskColor(patilResult.difficulty)}`}>{patilResult.text}</p>
                        </div>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>

                <Card className="p-4 bg-muted/50">
                  <h3 className="font-semibold text-foreground mb-2">Interpretación</h3>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>• Clase I: {'>'} 6.5 cm - Intubación fácil</p>
                    <p>• Clase II: 6.0 - 6.5 cm - Intubación moderada</p>
                    <p>• Clase III: {'<'} 6.0 cm - Intubación difícil</p>
                  </div>
                </Card>
              </div>
            </CalculatorCard>
          </TabsContent>
        </Tabs>

        <Card className={`p-6 ${getRiskBgColor(overallAssessment.risk)} border-2`}>
          <div className="flex items-start gap-3">
            <Wind className="w-6 h-6 text-primary mt-1" />
            <div className="flex-1">
              <h3 className="font-semibold text-foreground mb-2">Evaluación Global de Vía Aérea</h3>
              <div className="space-y-2">
                <Badge className={`${getRiskColor(overallAssessment.risk)} text-base`}>
                  {overallAssessment.risk === 'low' ? 'Riesgo Bajo' : overallAssessment.risk === 'medium' ? 'Riesgo Moderado' : 'Riesgo Alto'}
                </Badge>
                <p className="text-sm text-foreground">{overallAssessment.summary}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
