import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ClipboardList, Heart, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { CalculatorCard, ResultBadge } from '@/components/CalculatorCard';
import { ASA_CLASSIFICATIONS, APFEL_RISK, RCRI_FACTORS, RCRI_RISK_BY_SCORE } from '@/data/clinicalData';
import type { RiskLevel } from '@/lib/index';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

const getRiskColor = (riskLevel: RiskLevel): string => {
  switch (riskLevel) {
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

const getRiskBgColor = (riskLevel: RiskLevel): string => {
  switch (riskLevel) {
    case 'low':
      return 'bg-success-muted text-success border-success/30';
    case 'medium':
      return 'bg-warning-muted text-warning border-warning/30';
    case 'high':
      return 'bg-destructive/10 text-destructive border-destructive/30';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

const getAsaColor = (asaClass: string): string => {
  switch (asaClass) {
    case 'I':
      return 'bg-success-muted text-success border-success/30';
    case 'II':
      return 'bg-success-muted/60 text-success border-success/20';
    case 'III':
      return 'bg-warning-muted text-warning border-warning/30';
    case 'IV':
      return 'bg-warning/20 text-warning border-warning/40';
    case 'V':
      return 'bg-destructive/10 text-destructive border-destructive/30';
    case 'VI':
      return 'bg-muted text-muted-foreground border-border';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

export default function Escalas() {
  const [selectedAsa, setSelectedAsa] = useState<string | null>(null);
  const [rcriFactors, setRcriFactors] = useState<Set<string>>(new Set());
  const [apfelFactors, setApfelFactors] = useState<Set<string>>(new Set());

  const rcriScore = rcriFactors.size;
  const apfelScore = apfelFactors.size;

  const rcriRisk = RCRI_RISK_BY_SCORE.find((r) => r.score === rcriScore) || RCRI_RISK_BY_SCORE[0];
  const apfelRisk = APFEL_RISK.riskByScore.find((r) => r.score === apfelScore) || APFEL_RISK.riskByScore[0];

  const toggleRcri = (factorId: string) => {
    const newFactors = new Set(rcriFactors);
    if (newFactors.has(factorId)) {
      newFactors.delete(factorId);
    } else {
      newFactors.add(factorId);
    }
    setRcriFactors(newFactors);
  };

  const toggleApfel = (factorId: string) => {
    const newFactors = new Set(apfelFactors);
    if (newFactors.has(factorId)) {
      newFactors.delete(factorId);
    } else {
      newFactors.add(factorId);
    }
    setApfelFactors(newFactors);
  };

  return (
    <Layout>
      <div className="space-y-6 pb-24">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Escalas de Valoración</h1>
          <p className="text-muted-foreground">Escalas preoperatorias y de riesgo</p>
        </div>

        <Tabs defaultValue="asa" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="asa">ASA</TabsTrigger>
            <TabsTrigger value="rcri">RCRI</TabsTrigger>
            <TabsTrigger value="apfel">APFEL</TabsTrigger>
          </TabsList>

          <TabsContent value="asa" className="space-y-4 mt-6">
            <CalculatorCard
              title="Clasificación ASA"
              icon={ClipboardList}
              description="American Society of Anesthesiologists Physical Status Classification"
            >
              <div className="space-y-3">
                {ASA_CLASSIFICATIONS.map((asa) => (
                  <motion.div
                    key={asa.class}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card
                      className={`p-4 cursor-pointer transition-all border-2 ${
                        selectedAsa === asa.class
                          ? getAsaColor(asa.class)
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => setSelectedAsa(asa.class)}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center font-bold text-xl ${
                            selectedAsa === asa.class
                              ? getAsaColor(asa.class)
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {asa.class}
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold">{asa.description}</h3>
                            <Badge variant="outline" className={getRiskBgColor(asa.riskLevel)}>
                              {asa.mortalityRate}
                            </Badge>
                          </div>
                          <AnimatePresence>
                            {selectedAsa === asa.class && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-2"
                              >
                                <div className="text-sm text-muted-foreground">
                                  <p className="font-medium mb-1">Ejemplos:</p>
                                  <ul className="list-disc list-inside space-y-1">
                                    {asa.examples.map((example, idx) => (
                                      <li key={idx}>{example}</li>
                                    ))}
                                  </ul>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </CalculatorCard>
          </TabsContent>

          <TabsContent value="rcri" className="space-y-4 mt-6">
            <CalculatorCard
              title="RCRI Score"
              icon={Heart}
              description="Revised Cardiac Risk Index - Riesgo de complicaciones cardíacas perioperatorias"
            >
              <div className="space-y-4">
                <div className="space-y-3">
                  {RCRI_FACTORS.map((factor) => (
                    <Card
                      key={factor.id}
                      className="p-4 cursor-pointer hover:bg-accent/50 transition-colors"
                      onClick={() => toggleRcri(factor.id)}
                    >
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={rcriFactors.has(factor.id)}
                          onCheckedChange={() => toggleRcri(factor.id)}
                          className="mt-1"
                        />
                        <div className="flex-1 space-y-1">
                          <div className="font-medium">{factor.label}</div>
                          <div className="text-sm text-muted-foreground">{factor.description}</div>
                        </div>
                        {rcriFactors.has(factor.id) && (
                          <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                        )}
                      </div>
                    </Card>
                  ))}
                </div>

                <AnimatePresence>
                  {rcriScore > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-sm text-muted-foreground mb-1">Score RCRI</div>
                              <div className="text-4xl font-bold">{rcriScore}</div>
                            </div>
                            <Badge className={`text-lg px-4 py-2 ${getRiskBgColor(rcriRisk.riskLevel)}`}>
                              {rcriRisk.risk}%
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <AlertCircle className={`w-5 h-5 ${getRiskColor(rcriRisk.riskLevel)}`} />
                              <span className="font-medium">Riesgo de complicaciones cardíacas mayores</span>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Incluye: IAM, edema pulmonar, fibrilación ventricular, paro cardíaco, bloqueo AV completo
                            </p>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </CalculatorCard>
          </TabsContent>

          <TabsContent value="apfel" className="space-y-4 mt-6">
            <CalculatorCard
              title="APFEL Score"
              icon={AlertCircle}
              description="Riesgo de Náusea y Vómito Postoperatorio (NVPO)"
            >
              <div className="space-y-4">
                <div className="space-y-3">
                  {APFEL_RISK.factors.map((factor) => (
                    <Card
                      key={factor.id}
                      className="p-4 cursor-pointer hover:bg-accent/50 transition-colors"
                      onClick={() => toggleApfel(factor.id)}
                    >
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={apfelFactors.has(factor.id)}
                          onCheckedChange={() => toggleApfel(factor.id)}
                          className="mt-1"
                        />
                        <div className="flex-1 font-medium">{factor.label}</div>
                        {apfelFactors.has(factor.id) && (
                          <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                        )}
                      </div>
                    </Card>
                  ))}
                </div>

                <AnimatePresence>
                  {apfelScore > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-sm text-muted-foreground mb-1">Score APFEL</div>
                              <div className="text-4xl font-bold">{apfelScore}</div>
                            </div>
                            <Badge className="text-lg px-4 py-2 bg-warning-muted text-warning border-warning/30">
                              {apfelRisk.risk}%
                            </Badge>
                          </div>
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <AlertCircle className="w-5 h-5 text-warning" />
                              <span className="font-medium">Riesgo de NVPO</span>
                            </div>
                            <div className="p-3 bg-accent/50 rounded-lg">
                              <div className="text-sm font-medium mb-2">Recomendación:</div>
                              <div className="text-sm text-muted-foreground">{apfelRisk.recommendation}</div>
                            </div>
                            <div className="space-y-2">
                              <div className="text-sm font-medium">Opciones de profilaxis:</div>
                              <div className="grid grid-cols-1 gap-2">
                                {APFEL_RISK.prophylaxis.map((option, idx) => (
                                  <div
                                    key={idx}
                                    className="text-sm text-muted-foreground flex items-center gap-2"
                                  >
                                    <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                                    {option}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </CalculatorCard>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
