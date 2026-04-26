import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Syringe, Pill, AlertCircle, Info, ChevronDown } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { CalculatorCard, ResultBadge, InputField } from '@/components/CalculatorCard';
import { INDUCTION_DRUGS, NEUROAXIAL_SPINAL, NEUROAXIAL_EPIDURAL } from '@/data/clinicalData';
import { calculateInductionDoses } from '@/lib/calculations';
import type { InductionDrug } from '@/lib/index';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function Anestesia() {
  const [weight, setWeight] = useState<string>('70');
  const [selectedDrug, setSelectedDrug] = useState<InductionDrug | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<'IV' | 'IM'>('IV');
  const [showDrugDetails, setShowDrugDetails] = useState<string | null>(null);

  const weightNum = parseFloat(weight) || 0;
  const calculatedDoses = selectedDrug && weightNum > 0
    ? calculateInductionDoses(selectedDrug, weightNum)
    : null;

  return (
    <Layout>
      <div className="space-y-6 pb-24">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Anestesia</h1>
          <p className="text-muted-foreground">
            Cálculo de dosis y guías de administración
          </p>
        </div>

        <Tabs defaultValue="induccion" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="induccion">Inducción</TabsTrigger>
            <TabsTrigger value="neuroaxial">Neuroaxial</TabsTrigger>
          </TabsList>

          <TabsContent value="induccion" className="space-y-6 mt-6">
            <CalculatorCard
              title="Dosis de Inducción"
              icon={Syringe}
              description="Cálculo de dosis para inducción anestésica"
            >
              <div className="space-y-6">
                <InputField
                  label="Peso del Paciente"
                  value={weight}
                  onChange={setWeight}
                  unit="kg"
                  min={20}
                  max={200}
                  placeholder="70"
                />

                <div className="space-y-3">
                  <label className="text-sm font-medium">Seleccionar Fármaco</label>
                  <div className="grid grid-cols-1 gap-2">
                    {INDUCTION_DRUGS.map((drug) => (
                      <Button
                        key={drug.id}
                        variant={selectedDrug?.id === drug.id ? 'default' : 'outline'}
                        className="justify-start h-auto py-3 px-4"
                        onClick={() => {
                          setSelectedDrug(drug);
                          if (!drug.routes.includes(selectedRoute)) {
                            setSelectedRoute(drug.routes[0]);
                          }
                        }}
                      >
                        <div className="flex flex-col items-start w-full">
                          <span className="font-semibold">{drug.name}</span>
                          <span className="text-xs opacity-70">
                            {drug.doseRange.min}-{drug.doseRange.max} {drug.doseRange.unit}
                          </span>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>

                {selectedDrug && selectedDrug.routes.length > 1 && (
                  <div className="space-y-3">
                    <label className="text-sm font-medium">Vía de Administración</label>
                    <div className="flex gap-2">
                      {selectedDrug.routes.map((route) => (
                        <Button
                          key={route}
                          variant={selectedRoute === route ? 'default' : 'outline'}
                          className="flex-1"
                          onClick={() => setSelectedRoute(route)}
                        >
                          {route}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {calculatedDoses && selectedDrug && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4"
                    >
                      <Separator />
                      <div className="space-y-3">
                        <h3 className="font-semibold text-lg">Dosis Calculada</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <ResultBadge
                            label="Dosis Mínima"
                            value={calculatedDoses.minDose}
                            unit={calculatedDoses.unit.includes('µg') ? 'µg' : 'mg'}
                            riskLevel="low"
                          />
                          <ResultBadge
                            label="Dosis Máxima"
                            value={calculatedDoses.maxDose}
                            unit={calculatedDoses.unit.includes('µg') ? 'µg' : 'mg'}
                            riskLevel="medium"
                          />
                        </div>

                        {calculatedDoses.minVolume && calculatedDoses.maxVolume && (
                          <div className="grid grid-cols-2 gap-3">
                            <ResultBadge
                              label="Volumen Mínimo"
                              value={calculatedDoses.minVolume}
                              unit="mL"
                            />
                            <ResultBadge
                              label="Volumen Máximo"
                              value={calculatedDoses.maxVolume}
                              unit="mL"
                            />
                          </div>
                        )}

                        {selectedDrug.concentration && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Info className="h-4 w-4" />
                            <span>Concentración: {selectedDrug.concentration}</span>
                          </div>
                        )}
                      </div>

                      {selectedDrug.specialNotes.length > 0 && (
                      <Card className="p-4 bg-warning-muted border-warning/30">
                          <div className="flex items-start gap-2">
                            <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                            <div className="space-y-2">
                              <p className="font-semibold text-sm text-warning">Consideraciones Especiales</p>
                              <ul className="text-sm text-warning-foreground space-y-1">
                                {selectedDrug.specialNotes.map((note, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                                    <span className="text-warning mt-1">•</span>
                                    <span>{note}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </Card>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </CalculatorCard>

            <div className="space-y-3">
              <h2 className="text-xl font-semibold">Información de Fármacos</h2>
              <div className="space-y-3">
                {INDUCTION_DRUGS.map((drug) => (
                  <Card key={drug.id} className="overflow-hidden">
                    <button
                      className="w-full p-4 text-left flex items-center justify-between hover:bg-muted/50 transition-colors"
                      onClick={() => setShowDrugDetails(showDrugDetails === drug.id ? null : drug.id)}
                    >
                      <div className="flex-1">
                        <h3 className="font-semibold">{drug.name}</h3>
                        <p className="text-sm text-muted-foreground">{drug.mechanism}</p>
                      </div>
                      <ChevronDown
                        className={`h-5 w-5 transition-transform ${showDrugDetails === drug.id ? 'rotate-180' : ''}`}
                      />
                    </button>
                    <AnimatePresence>
                      {showDrugDetails === drug.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 pt-0 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <p className="text-xs text-muted-foreground">Inicio</p>
                                <p className="text-sm font-medium">{drug.onset}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Duración</p>
                                <p className="text-sm font-medium">{drug.duration}</p>
                              </div>
                            </div>

                            <div>
                              <p className="text-sm font-semibold mb-2">Indicaciones</p>
                              <div className="flex flex-wrap gap-2">
                                {drug.indications.map((indication, idx) => (
                                  <Badge key={idx} variant="secondary" className="text-xs">
                                    {indication}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            <div>
                              <p className="text-sm font-semibold mb-2">Contraindicaciones</p>
                              <ul className="text-sm space-y-1">
                                {drug.contraindications.map((contra, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-destructive mt-1">•</span>
                                    <span>{contra}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="neuroaxial" className="space-y-6 mt-6">
            <Tabs defaultValue="espinal" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="espinal">Espinal</TabsTrigger>
                <TabsTrigger value="epidural">Epidural</TabsTrigger>
              </TabsList>

              <TabsContent value="espinal" className="space-y-6 mt-6">
                <CalculatorCard
                  title="Anestesia Espinal (Raquídea)"
                  icon={Pill}
                  description="Dosis de anestésicos locales y adyuvantes"
                >
                  <div className="space-y-6">
                    {NEUROAXIAL_SPINAL.map((drug) => (
                      <Card key={drug.id} className="p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold">{drug.name}</h3>
                            <p className="text-sm text-muted-foreground">{drug.concentration}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Inicio</p>
                            <p className="text-sm font-medium">{drug.onset}</p>
                          </div>
                        </div>

                        {drug.doseRange.cesarean && (
                          <div className="space-y-2">
                            <p className="text-sm font-semibold">Dosis por Procedimiento</p>
                            <div className="grid gap-2">
                              {drug.doseRange.cesarean && (
                                <div className="flex justify-between items-center p-2 bg-muted/50 rounded">
                                  <span className="text-sm">Cesárea</span>
                                  <span className="text-sm font-mono font-semibold">{drug.doseRange.cesarean}</span>
                                </div>
                              )}
                              {drug.doseRange.lowerAbdomen && (
                                <div className="flex justify-between items-center p-2 bg-muted/50 rounded">
                                  <span className="text-sm">Abdomen Bajo</span>
                                  <span className="text-sm font-mono font-semibold">{drug.doseRange.lowerAbdomen}</span>
                                </div>
                              )}
                              {drug.doseRange.lowerLimbs && (
                                <div className="flex justify-between items-center p-2 bg-muted/50 rounded">
                                  <span className="text-sm">MMII</span>
                                  <span className="text-sm font-mono font-semibold">{drug.doseRange.lowerLimbs}</span>
                                </div>
                              )}
                              {drug.doseRange.general && (
                                <div className="flex justify-between items-center p-2 bg-muted/50 rounded">
                                  <span className="text-sm">General</span>
                                  <span className="text-sm font-mono font-semibold">{drug.doseRange.general}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground">Duración: {drug.duration}</p>
                          {drug.notes.length > 0 && (
                            <ul className="text-xs text-muted-foreground space-y-1 mt-2">
                              {drug.notes.map((note, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <span className="mt-1">•</span>
                                  <span>{note}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                </CalculatorCard>
              </TabsContent>

              <TabsContent value="epidural" className="space-y-6 mt-6">
                <CalculatorCard
                  title="Anestesia Epidural"
                  icon={Pill}
                  description="Dosis de anestésicos locales y técnicas de infusión"
                >
                  <div className="space-y-6">
                    {NEUROAXIAL_EPIDURAL.map((drug) => (
                      <Card key={drug.id} className="p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold">{drug.name}</h3>
                            <p className="text-sm text-muted-foreground">{drug.concentration}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Inicio</p>
                            <p className="text-sm font-medium">{drug.onset}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          {drug.volume && (
                            <div>
                              <p className="text-xs text-muted-foreground">Volumen Inicial</p>
                              <p className="text-sm font-mono font-semibold">{drug.volume}</p>
                            </div>
                          )}
                          {drug.infusionRate && (
                            <div>
                              <p className="text-xs text-muted-foreground">Infusión</p>
                              <p className="text-sm font-mono font-semibold">{drug.infusionRate}</p>
                            </div>
                          )}
                          {drug.doseRange.general && (
                            <div className="col-span-2">
                              <p className="text-xs text-muted-foreground">Dosis</p>
                              <p className="text-sm font-mono font-semibold">{drug.doseRange.general}</p>
                            </div>
                          )}
                        </div>

                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground">Duración: {drug.duration}</p>
                          {drug.notes.length > 0 && (
                            <ul className="text-xs text-muted-foreground space-y-1 mt-2">
                              {drug.notes.map((note, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <span className="mt-1">•</span>
                                  <span>{note}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </Card>
                    ))}

                    <Card className="p-4 bg-info-muted border-info/30">
                      <div className="flex items-start gap-2">
                        <Info className="h-5 w-5 text-info flex-shrink-0 mt-0.5" />
                        <div className="space-y-2">
                          <p className="font-semibold text-sm text-info">Dosis Prueba Epidural</p>
                          <p className="text-sm text-info-foreground">
                            Lidocaína 1.5% + Epinefrina 1:200,000 (3 mL)
                          </p>
                          <p className="text-xs text-info-foreground">
                            Observar: taquicardia (&gt;20 lpm), HTA, bloqueo motor en 3-5 minutos
                          </p>
                        </div>
                      </div>
                    </Card>
                  </div>
                </CalculatorCard>
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
