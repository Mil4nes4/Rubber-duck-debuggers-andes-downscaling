/** Formato del pronóstico (esquema 1). Mantener sincronizado con app/formato_pronostico.py. */
export interface Grilla {
  filas: number;
  cols: number;
  lats: number[];
  lons: number[];
  fila0: "sur" | "norte";
}

export interface MetaPronostico {
  esquema: 1;
  generado_utc: string;
  ejemplo: boolean;
  modelo: { nombre?: string; descripcion?: string; archivo?: string };
  origen_gfs: string;
  avisos: string[];
  /** Solo en un caso pasado (generar_pronostico.py --desde): de cuándo es y de dónde salió el GFS. */
  pasado?: { desde_utc: string; fuente: string; nota: string };
  /** Solo en el escenario de demostración (datos/escenario.ts): datos simulados, no un pronóstico. */
  escenario?: "helada";
  horas_utc: string[]; // 'YYYYMMDDHH'
  variables: ["RH", "T", "U", "V"];
  unidades: Record<string, string>;
  escala: number;
  grilla: Grilla; // fino 3 km, fila 0 = sur
  gfs_grilla: Grilla; // GFS 27 km, fila 0 = norte
  binario: { archivo: string; tipo: "int16le"; bloques: string[]; bytes: number };
}

/** Un campo de una hora en la grilla fina (índice = fila * cols + col, fila 0 = sur). */
export interface Campo {
  T: Float32Array; // °C
  RH: Float32Array; // %
  U: Float32Array; // m/s, hacia el este
  V: Float32Array; // m/s, hacia el norte
}

export interface Celdas {
  filas: number;
  cols: number;
  fila0: "sur";
  lats: number[];
  lons: number[];
  dem: number[];
  fuente: string;
  marco: { sur: number; norte: number; oeste: number; este: number };
  alto: { archivo: string; ancho: number; alto: number; hMin: number; hMax: number };
  sat: { archivo: string; ancho: number; alto: number };
}
