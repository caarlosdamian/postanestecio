import type {
  Sex,
  IBWResult,
  VTResult,
  ABLResult,
  GFRResult,
  IMCResult,
  InductionDrug,
  RiskLevel,
} from './index';

export function calculateIBW(sex: Sex, heightCm: number): IBWResult {
  const heightInches = heightCm / 2.54;
  const baseHeight = 60;
  const heightDiff = heightInches - baseHeight;

  let ibw: number;
  let formula: string;

  if (sex === 'M') {
    ibw = 50 + 2.3 * heightDiff;
    formula = 'Devine (Hombre): 50 + 2.3 × (talla - 152.4cm) / 2.54';
  } else {
    ibw = 45.5 + 2.3 * heightDiff;
    formula = 'Devine (Mujer): 45.5 + 2.3 × (talla - 152.4cm) / 2.54';
  }

  ibw = Math.max(ibw, 30);

  const vtRange = {
    min: Math.round(ibw * 6),
    max: Math.round(ibw * 8),
  };

  return {
    ibw: Math.round(ibw * 10) / 10,
    formula,
    vtRange,
  };
}

export function calculateVT(ibw: number, mlPerKg: number = 6): VTResult {
  const vtMin = Math.round(ibw * 6);
  const vtMax = Math.round(ibw * 8);
  const selectedVt = Math.round(ibw * mlPerKg);

  const protectiveVentilation = mlPerKg <= 6;

  let peepRecommendation: string;
  if (protectiveVentilation) {
    peepRecommendation = 'PEEP 5-10 cmH₂O (ventilación protectora)';
  } else if (mlPerKg <= 7) {
    peepRecommendation = 'PEEP 5-8 cmH₂O';
  } else {
    peepRecommendation = 'PEEP 5 cmH₂O (considerar reducir VT)';
  }

  return {
    vtMin,
    vtMax,
    peepRecommendation,
    protectiveVentilation,
  };
}

export function calculateABL(
  sex: Sex,
  weight: number,
  hctInitial: number,
  hctMinimum: number
): ABLResult {
  const ebvPerKg = sex === 'M' ? 70 : 65;
  const ebv = Math.round(weight * ebvPerKg);

  const abl = Math.round(ebv * ((hctInitial - hctMinimum) / hctInitial));

  let riskLevel: RiskLevel;
  let transfusionTrigger: string;

  if (hctMinimum >= 30) {
    riskLevel = 'low';
    transfusionTrigger = 'Hct < 21-24% (paciente sano)';
  } else if (hctMinimum >= 24) {
    riskLevel = 'medium';
    transfusionTrigger = 'Hct < 24-27% (comorbilidades)';
  } else {
    riskLevel = 'high';
    transfusionTrigger = 'Hct < 27-30% (cardiopatía/alto riesgo)';
  }

  return {
    ebv,
    abl,
    transfusionTrigger,
    riskLevel,
  };
}

export function calculateGFR(
  age: number,
  sex: Sex,
  weight: number,
  creatinine: number
): GFRResult {
  const sexFactor = sex === 'F' ? 0.85 : 1;
  const gfr = Math.round(
    ((140 - age) * weight * sexFactor) / (72 * creatinine)
  );

  let ckdStage: number;
  let stageDescription: string;
  let riskLevel: RiskLevel;
  let clinicalInterpretation: string;

  if (gfr >= 90) {
    ckdStage = 1;
    stageDescription = 'G1: Normal o alta';
    riskLevel = 'low';
    clinicalInterpretation = 'Función renal normal';
  } else if (gfr >= 60) {
    ckdStage = 2;
    stageDescription = 'G2: Levemente disminuida';
    riskLevel = 'low';
    clinicalInterpretation = 'Función renal levemente reducida';
  } else if (gfr >= 45) {
    ckdStage = 3;
    stageDescription = 'G3a: Leve-moderada';
    riskLevel = 'medium';
    clinicalInterpretation = 'Ajustar dosis de fármacos renales';
  } else if (gfr >= 30) {
    ckdStage = 3;
    stageDescription = 'G3b: Moderada-severa';
    riskLevel = 'medium';
    clinicalInterpretation = 'Precaución con nefrotóxicos';
  } else if (gfr >= 15) {
    ckdStage = 4;
    stageDescription = 'G4: Severamente disminuida';
    riskLevel = 'high';
    clinicalInterpretation = 'Evitar nefrotóxicos, considerar diálisis';
  } else {
    ckdStage = 5;
    stageDescription = 'G5: Falla renal';
    riskLevel = 'high';
    clinicalInterpretation = 'Requiere diálisis o trasplante';
  }

  return {
    gfr,
    ckdStage,
    stageDescription,
    riskLevel,
    clinicalInterpretation,
  };
}

export function calculateIMC(weight: number, heightCm: number): IMCResult {
  const heightM = heightCm / 100;
  const imc = weight / (heightM * heightM);
  const imcRounded = Math.round(imc * 10) / 10;

  let category: string;
  let obesityClass: string | undefined;
  let riskLevel: RiskLevel;
  let clinicalInterpretation: string;

  if (imcRounded < 18.5) {
    category = 'Bajo peso';
    riskLevel = 'medium';
    clinicalInterpretation = 'Riesgo de desnutrición, ajustar dosis';
  } else if (imcRounded < 25) {
    category = 'Normal';
    riskLevel = 'low';
    clinicalInterpretation = 'Peso saludable';
  } else if (imcRounded < 30) {
    category = 'Sobrepeso';
    riskLevel = 'low';
    clinicalInterpretation = 'Considerar peso ideal para dosis';
  } else if (imcRounded < 35) {
    category = 'Obesidad';
    obesityClass = 'Clase I';
    riskLevel = 'medium';
    clinicalInterpretation = 'Usar peso ideal para la mayoría de fármacos';
  } else if (imcRounded < 40) {
    category = 'Obesidad';
    obesityClass = 'Clase II';
    riskLevel = 'high';
    clinicalInterpretation = 'Vía aérea difícil probable, usar peso ajustado';
  } else {
    category = 'Obesidad mórbida';
    obesityClass = 'Clase III';
    riskLevel = 'high';
    clinicalInterpretation =
      'Alto riesgo anestésico, considerar peso ajustado/ideal según fármaco';
  }

  return {
    imc: imcRounded,
    category,
    obesityClass,
    riskLevel,
    clinicalInterpretation,
  };
}

export function calculateInductionDoses(
  drug: InductionDrug,
  weight: number
): {
  minDose: number;
  maxDose: number;
  minVolume?: number;
  maxVolume?: number;
  unit: string;
} {
  const minDose = Math.round(drug.doseRange.min * weight * 10) / 10;
  const maxDose = Math.round(drug.doseRange.max * weight * 10) / 10;

  let minVolume: number | undefined;
  let maxVolume: number | undefined;

  if (drug.concentration) {
    const concentrationMatch = drug.concentration.match(/([\d.]+)\s*(mg|mcg)\/ml/i);
    if (concentrationMatch) {
      const concValue = parseFloat(concentrationMatch[1]);
      const concUnit = concentrationMatch[2].toLowerCase();

      if (drug.doseRange.unit === 'mg/kg' && concUnit === 'mg') {
        minVolume = Math.round((minDose / concValue) * 10) / 10;
        maxVolume = Math.round((maxDose / concValue) * 10) / 10;
      } else if (drug.doseRange.unit === 'µg/kg' && concUnit === 'mcg') {
        minVolume = Math.round((minDose / concValue) * 10) / 10;
        maxVolume = Math.round((maxDose / concValue) * 10) / 10;
      }
    }
  }

  return {
    minDose,
    maxDose,
    minVolume,
    maxVolume,
    unit: drug.doseRange.unit,
  };
}

export function getRiskColor(riskLevel: RiskLevel): string {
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
}

export function getRiskBgColor(riskLevel: RiskLevel): string {
  switch (riskLevel) {
    case 'low':
      return 'bg-success-muted border-success/30';
    case 'medium':
      return 'bg-warning-muted border-warning/30';
    case 'high':
      return 'bg-destructive/10 border-destructive/30';
    default:
      return 'bg-muted';
  }
}