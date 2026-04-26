import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calculator, Heart, Droplet, Activity, Scale } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { CalculatorCard, ResultBadge, InputField, RangeBar } from '@/components/CalculatorCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import type { Sex } from '@/lib/index';
import {
  calculateIBW,
  calculateVT,
  calculateABL,
  calculateGFR,
  calculateIMC,
  getRiskColor,
  getRiskBgColor,
} from '@/lib/calculations';

export default function Calculadoras() {
  const [ibwSex, setIbwSex] = useState<Sex>('M');
  const [ibwHeight, setIbwHeight] = useState('');
  const [ibwWeight, setIbwWeight] = useState('');
  const [ibwResult, setIbwResult] = useState<ReturnType<typeof calculateIBW> | null>(null);

  const [vtMlPerKg, setVtMlPerKg] = useState('6');
  const [vtResult, setVtResult] = useState<ReturnType<typeof calculateVT> | null>(null);

  const [ablSex, setAblSex] = useState<Sex>('M');
  const [ablWeight, setAblWeight] = useState('');
  const [ablHctInitial, setAblHctInitial] = useState('');
  const [ablHctMinimum, setAblHctMinimum] = useState('');
  const [ablResult, setAblResult] = useState<ReturnType<typeof calculateABL> | null>(null);

  const [gfrAge, setGfrAge] = useState('');
  const [gfrSex, setGfrSex] = useState<Sex>('M');
  const [gfrWeight, setGfrWeight] = useState('');
  const [gfrCreatinine, setGfrCreatinine] = useState('');
  const [gfrResult, setGfrResult] = useState<ReturnType<typeof calculateGFR> | null>(null);

  const [imcWeight, setImcWeight] = useState('');
  const [imcHeight, setImcHeight] = useState('');
  const [imcResult, setImcResult] = useState<ReturnType<typeof calculateIMC> | null>(null);

  const handleIBWCalculate = () => {
    const height = parseFloat(ibwHeight);
    const weight = parseFloat(ibwWeight);
    if (height > 0) {
      const result = calculateIBW(ibwSex, height);
      if (weight > 0) {
        const imc = weight / Math.pow(height / 100, 2);
        if (imc >= 30) {
          result.abw = Math.round((result.ibw + (weight - result.ibw) * 0.4) * 10) / 10;
        }
      }
      setIbwResult(result);
      if (result.ibw > 0) {
        setVtResult(calculateVT(result.ibw, parseFloat(vtMlPerKg)));
      }
    }
  };

  const handleVTCalculate = () => {
    if (ibwResult && ibwResult.ibw > 0) {
      setVtResult(calculateVT(ibwResult.ibw, parseFloat(vtMlPerKg)));
    }
  };

  const handleABLCalculate = () => {
    const weight = parseFloat(ablWeight);
    const hctInitial = parseFloat(ablHctInitial);
    const hctMinimum = parseFloat(ablHctMinimum);
    if (weight > 0 && hctInitial > 0 && hctMinimum > 0) {
      setAblResult(calculateABL(ablSex, weight, hctInitial, hctMinimum));
    }
  };

  const handleGFRCalculate = () => {
    const age = parseFloat(gfrAge);
    const weight = parseFloat(gfrWeight);
    const creatinine = parseFloat(gfrCreatinine);
    if (age > 0 && weight > 0 && creatinine > 0) {
      setGfrResult(calculateGFR(age, gfrSex, weight, creatinine));
    }
  };

  const handleIMCCalculate = () => {
    const weight = parseFloat(imcWeight);
    const height = parseFloat(imcHeight);
    if (weight > 0 && height > 0) {
      setImcResult(calculateIMC(weight, height));
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background py-6 px-4">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Calculadoras</h1>
            <p className="text-muted-foreground">Cálculos fisiológicos esenciales</p>
          </div>

          <Tabs defaultValue="ibw" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="ibw" className="text-xs">IBW</TabsTrigger>
              <TabsTrigger value="vt" className="text-xs">VT</TabsTrigger>
              <TabsTrigger value="abl" className="text-xs">ABL</TabsTrigger>
              <TabsTrigger value="gfr" className="text-xs">TFG</TabsTrigger>
              <TabsTrigger value="imc" className="text-xs">IMC</TabsTrigger>
            </TabsList>

            <TabsContent value="ibw" className="space-y-4 mt-6">
              <CalculatorCard
                title="Peso Ideal Predicho (IBW)"
                icon={Scale}
                description="Fórmula de Devine para cálculo de peso ideal"
              >
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Sexo</label>
                    <div className="flex gap-2">
                      <Button
                        variant={ibwSex === 'M' ? 'default' : 'outline'}
                        onClick={() => setIbwSex('M')}
                        className="flex-1"
                      >
                        Masculino
                      </Button>
                      <Button
                        variant={ibwSex === 'F' ? 'default' : 'outline'}
                        onClick={() => setIbwSex('F')}
                        className="flex-1"
                      >
                        Femenino
                      </Button>
                    </div>
                  </div>

                  <InputField
                    label="Talla"
                    value={ibwHeight}
                    onChange={setIbwHeight}
                    unit="cm"
                    min={100}
                    max={250}
                    placeholder="170"
                  />

                  <InputField
                    label="Peso Actual (opcional)"
                    value={ibwWeight}
                    onChange={setIbwWeight}
                    unit="kg"
                    min={30}
                    max={300}
                    placeholder="70"
                  />

                  <Button onClick={handleIBWCalculate} className="w-full" size="lg">
                    <Calculator className="w-4 h-4 mr-2" />
                    Calcular
                  </Button>

                  <AnimatePresence>
                    {ibwResult && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-4 pt-4 border-t border-border"
                      >
                        <ResultBadge
                          label="Peso Ideal (IBW)"
                          value={ibwResult.ibw}
                          unit="kg"
                          riskLevel="low"
                        />

                        {ibwResult.abw && (
                          <ResultBadge
                            label="Peso Ajustado (ABW)"
                            value={ibwResult.abw}
                            unit="kg"
                            riskLevel="medium"
                          />
                        )}

                        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                          <p className="text-sm font-medium text-foreground">Volumen Tidal Recomendado</p>
                          <div className="flex items-center justify-between">
                            <span className="text-2xl font-bold text-primary">
                              {ibwResult.vtRange.min} - {ibwResult.vtRange.max}
                            </span>
                            <span className="text-sm text-muted-foreground">mL</span>
                          </div>
                          <RangeBar
                            value={(ibwResult.vtRange.min + ibwResult.vtRange.max) / 2}
                            min={ibwResult.vtRange.min}
                            max={ibwResult.vtRange.max}
                            optimalMin={ibwResult.vtRange.min}
                            optimalMax={ibwResult.vtRange.max}
                            unit="mL"
                          />
                        </div>

                        <div className="text-xs text-muted-foreground bg-muted/30 rounded p-3">
                          <p className="font-medium mb-1">Fórmula utilizada:</p>
                          <p>{ibwResult.formula}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </CalculatorCard>
            </TabsContent>

            <TabsContent value="vt" className="space-y-4 mt-6">
              <CalculatorCard
                title="Volumen Tidal"
                icon={Activity}
                description="Cálculo de volumen tidal para ventilación mecánica"
              >
                <div className="space-y-4">
                  {!ibwResult ? (
                    <div className="bg-warning-muted border border-warning/30 rounded-lg p-4 text-sm text-warning-foreground">
                      <p className="font-medium mb-1">⚠️ Primero calcule el Peso Ideal (IBW)</p>
                      <p>El volumen tidal se calcula basado en el peso ideal predicho.</p>
                    </div>
                  ) : (
                    <>
                      <div className="bg-primary/5 rounded-lg p-4">
                        <p className="text-sm text-muted-foreground mb-1">Peso Ideal (IBW)</p>
                        <p className="text-2xl font-bold text-primary">{ibwResult.ibw} kg</p>
                      </div>

                      <InputField
                        label="Volumen por kg"
                        value={vtMlPerKg}
                        onChange={setVtMlPerKg}
                        unit="mL/kg"
                        min={4}
                        max={10}
                        placeholder="6"
                      />

                      <Button onClick={handleVTCalculate} className="w-full" size="lg">
                        <Calculator className="w-4 h-4 mr-2" />
                        Calcular
                      </Button>

                      <AnimatePresence>
                        {vtResult && (
                          <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                            className="space-y-4 pt-4 border-t border-border"
                          >
                            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                              <p className="text-sm font-medium text-foreground">Rango de Volumen Tidal</p>
                              <div className="flex items-center justify-between">
                                <span className="text-2xl font-bold text-primary">
                                  {vtResult.vtMin} - {vtResult.vtMax}
                                </span>
                                <span className="text-sm text-muted-foreground">mL</span>
                              </div>
                              <RangeBar
                                value={(vtResult.vtMin + vtResult.vtMax) / 2}
                                min={vtResult.vtMin}
                                max={vtResult.vtMax}
                                optimalMin={vtResult.vtMin}
                                optimalMax={vtResult.vtMax}
                                unit="mL"
                              />
                            </div>

                            {vtResult.protectiveVentilation && (
                              <div className="bg-success-muted border border-success/30 rounded-lg p-4">
                                <p className="text-sm font-medium text-success mb-1">✓ Ventilación Protectora</p>
                                <p className="text-xs text-success/80">VT ≤ 6 mL/kg - Reduce lesión pulmonar</p>
                              </div>
                            )}

                            <ResultBadge
                              label="PEEP Recomendado"
                              value={vtResult.peepRecommendation}
                              riskLevel={vtResult.protectiveVentilation ? 'low' : 'medium'}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </div>
              </CalculatorCard>
            </TabsContent>

            <TabsContent value="abl" className="space-y-4 mt-6">
              <CalculatorCard
                title="Sangrado Permisible (ABL)"
                icon={Droplet}
                description="Cálculo de pérdida sanguínea permisible"
              >
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Sexo</label>
                    <div className="flex gap-2">
                      <Button
                        variant={ablSex === 'M' ? 'default' : 'outline'}
                        onClick={() => setAblSex('M')}
                        className="flex-1"
                      >
                        Masculino
                      </Button>
                      <Button
                        variant={ablSex === 'F' ? 'default' : 'outline'}
                        onClick={() => setAblSex('F')}
                        className="flex-1"
                      >
                        Femenino
                      </Button>
                    </div>
                  </div>

                  <InputField
                    label="Peso"
                    value={ablWeight}
                    onChange={setAblWeight}
                    unit="kg"
                    min={30}
                    max={200}
                    placeholder="70"
                  />

                  <InputField
                    label="Hematocrito Inicial"
                    value={ablHctInitial}
                    onChange={setAblHctInitial}
                    unit="%"
                    min={20}
                    max={60}
                    placeholder="40"
                  />

                  <InputField
                    label="Hematocrito Mínimo Aceptable"
                    value={ablHctMinimum}
                    onChange={setAblHctMinimum}
                    unit="%"
                    min={15}
                    max={40}
                    placeholder="24"
                  />

                  <Button onClick={handleABLCalculate} className="w-full" size="lg">
                    <Calculator className="w-4 h-4 mr-2" />
                    Calcular
                  </Button>

                  <AnimatePresence>
                    {ablResult && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-4 pt-4 border-t border-border"
                      >
                        <ResultBadge
                          label="Volumen Sanguíneo Estimado (EBV)"
                          value={ablResult.ebv}
                          unit="mL"
                          riskLevel="low"
                        />

                        <ResultBadge
                          label="Sangrado Permisible (ABL)"
                          value={ablResult.abl}
                          unit="mL"
                          riskLevel={ablResult.riskLevel}
                        />

                        <div className={`rounded-lg p-4 border ${getRiskBgColor(ablResult.riskLevel)}`}>
                          <p className={`text-sm font-medium ${getRiskColor(ablResult.riskLevel)} mb-1`}>
                            Umbral de Transfusión
                          </p>
                          <p className="text-sm text-foreground">{ablResult.transfusionTrigger}</p>
                        </div>

                        <div className="text-xs text-muted-foreground bg-muted/30 rounded p-3">
                          <p className="font-medium mb-1">Fórmula:</p>
                          <p>EBV = Peso × {ablSex === 'M' ? '70' : '65'} mL/kg</p>
                          <p>ABL = EBV × (Hct inicial - Hct mínimo) / Hct inicial</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </CalculatorCard>
            </TabsContent>

            <TabsContent value="gfr" className="space-y-4 mt-6">
              <CalculatorCard
                title="Tasa de Filtrado Glomerular (TFG)"
                icon={Activity}
                description="Fórmula de Cockcroft-Gault"
              >
                <div className="space-y-4">
                  <InputField
                    label="Edad"
                    value={gfrAge}
                    onChange={setGfrAge}
                    unit="años"
                    min={18}
                    max={120}
                    placeholder="50"
                  />

                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Sexo</label>
                    <div className="flex gap-2">
                      <Button
                        variant={gfrSex === 'M' ? 'default' : 'outline'}
                        onClick={() => setGfrSex('M')}
                        className="flex-1"
                      >
                        Masculino
                      </Button>
                      <Button
                        variant={gfrSex === 'F' ? 'default' : 'outline'}
                        onClick={() => setGfrSex('F')}
                        className="flex-1"
                      >
                        Femenino
                      </Button>
                    </div>
                  </div>

                  <InputField
                    label="Peso"
                    value={gfrWeight}
                    onChange={setGfrWeight}
                    unit="kg"
                    min={30}
                    max={200}
                    placeholder="70"
                  />

                  <InputField
                    label="Creatinina Sérica"
                    value={gfrCreatinine}
                    onChange={setGfrCreatinine}
                    unit="mg/dL"
                    min={0.1}
                    max={15}
                    placeholder="1.0"
                  />

                  <Button onClick={handleGFRCalculate} className="w-full" size="lg">
                    <Calculator className="w-4 h-4 mr-2" />
                    Calcular
                  </Button>

                  <AnimatePresence>
                    {gfrResult && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-4 pt-4 border-t border-border"
                      >
                        <ResultBadge
                          label="TFG (Cockcroft-Gault)"
                          value={gfrResult.gfr}
                          unit="mL/min"
                          riskLevel={gfrResult.riskLevel}
                        />

                        <div className={`rounded-lg p-4 border ${getRiskBgColor(gfrResult.riskLevel)}`}>
                          <p className={`text-sm font-medium ${getRiskColor(gfrResult.riskLevel)} mb-1`}>
                            {gfrResult.stageDescription}
                          </p>
                          <p className="text-sm text-foreground">{gfrResult.clinicalInterpretation}</p>
                        </div>

                        <div className="bg-muted/30 rounded-lg p-4">
                          <p className="text-xs font-medium text-muted-foreground mb-2">Estadios ERC (KDIGO)</p>
                          <div className="space-y-1 text-xs">
                            <div className="flex justify-between">
                              <span>G1: ≥90 mL/min</span>
                              <span className="text-success">Normal</span>
                            </div>
                            <div className="flex justify-between">
                              <span>G2: 60-89 mL/min</span>
                              <span className="text-success">Leve</span>
                            </div>
                            <div className="flex justify-between">
                              <span>G3a: 45-59 mL/min</span>
                              <span className="text-warning">Moderada</span>
                            </div>
                            <div className="flex justify-between">
                              <span>G3b: 30-44 mL/min</span>
                              <span className="text-warning">Moderada-Severa</span>
                            </div>
                            <div className="flex justify-between">
                              <span>G4: 15-29 mL/min</span>
                              <span className="text-destructive">Severa</span>
                            </div>
                            <div className="flex justify-between">
                              <span>G5: &lt;15 mL/min</span>
                              <span className="text-destructive">Falla Renal</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </CalculatorCard>
            </TabsContent>

            <TabsContent value="imc" className="space-y-4 mt-6">
              <CalculatorCard
                title="Índice de Masa Corporal (IMC)"
                icon={Heart}
                description="Clasificación de peso corporal"
              >
                <div className="space-y-4">
                  <InputField
                    label="Peso"
                    value={imcWeight}
                    onChange={setImcWeight}
                    unit="kg"
                    min={30}
                    max={300}
                    placeholder="70"
                  />

                  <InputField
                    label="Talla"
                    value={imcHeight}
                    onChange={setImcHeight}
                    unit="cm"
                    min={100}
                    max={250}
                    placeholder="170"
                  />

                  <Button onClick={handleIMCCalculate} className="w-full" size="lg">
                    <Calculator className="w-4 h-4 mr-2" />
                    Calcular
                  </Button>

                  <AnimatePresence>
                    {imcResult && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-4 pt-4 border-t border-border"
                      >
                        <div className="bg-primary/5 rounded-lg p-6 text-center">
                          <p className="text-sm text-muted-foreground mb-2">IMC</p>
                          <p className="text-4xl font-bold text-primary mb-1">{imcResult.imc}</p>
                          <p className="text-sm text-muted-foreground">kg/m²</p>
                        </div>

                        <div className={`rounded-lg p-4 border ${getRiskBgColor(imcResult.riskLevel)}`}>
                          <p className={`text-lg font-semibold ${getRiskColor(imcResult.riskLevel)} mb-1`}>
                            {imcResult.category}
                            {imcResult.obesityClass && ` - ${imcResult.obesityClass}`}
                          </p>
                          <p className="text-sm text-foreground">{imcResult.clinicalInterpretation}</p>
                        </div>

                        <div className="bg-muted/30 rounded-lg p-4">
                          <p className="text-xs font-medium text-muted-foreground mb-2">Clasificación OMS</p>
                          <div className="space-y-1 text-xs">
                            <div className="flex justify-between">
                              <span>&lt;18.5</span>
                              <span className="text-warning">Bajo peso</span>
                            </div>
                            <div className="flex justify-between">
                              <span>18.5 - 24.9</span>
                              <span className="text-success">Normal</span>
                            </div>
                            <div className="flex justify-between">
                              <span>25.0 - 29.9</span>
                              <span className="text-warning">Sobrepeso</span>
                            </div>
                            <div className="flex justify-between">
                              <span>30.0 - 34.9</span>
                              <span className="text-warning">Obesidad I</span>
                            </div>
                            <div className="flex justify-between">
                              <span>35.0 - 39.9</span>
                              <span className="text-destructive">Obesidad II</span>
                            </div>
                            <div className="flex justify-between">
                              <span>≥40.0</span>
                              <span className="text-destructive">Obesidad III</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </CalculatorCard>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
