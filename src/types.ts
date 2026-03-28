export interface Campo {
  nombre: string;
  tipo: string;
  tamano: number | string;
  obligacion: string;
  descripcion?: string;
}

export interface Tabla {
  id: string;
  nombre: string;
  nombreTecnico?: string;
  categoria?: string;
  descripcion: string;
  campos: Campo[];
}

export interface Capa {
  id: string;
  nombre: string;
  nombreTecnico?: string;
  categoria?: string;
  geometria: string;
  descripcion: string;
  campos: Campo[];
  tablasRelacionadas: string[];
}

export interface ANLAData {
  capas: Capa[];
  tablas: Tabla[];
}
