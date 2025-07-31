interface Coordenadas {
  lat: number;
  lon: number;
}

type EstadoValor = 'Identificado' | 'No identificado';
type EstadoClienteValor =
  | 'Identificado'
  | 'No identificado'
  | 'Otro transformador'
  | null;

interface Estado {
  valor: EstadoValor;
  fecha: string; // ISO Date String
  coordenadas: Coordenadas;
}

interface FotosTransformador {
  foto_transformador: string; // URL
  foto_medidor: string; // URL
  foto_pintado_apoyo: string; // URL
}

interface OtroTransformador {
  id_pintado_apoyo: string;
  coordenadas: Coordenadas;
  fotos: {
    foto_transformador: string; // URL
    foto_medidor?: string; // URL
    foto_pintado_apoyo: string; // URL
  };
}

export interface EstadoCliente {
  valor: EstadoClienteValor;
  fecha: string; // ISO Date String
  coordenadas: Coordenadas;
}

export interface FotosCliente {
  foto_medidor: string; // URL
  foto_fachada: string; // URL
}

export interface Cliente {
  nombre: string;
  direccion: string;
  medidor: string;
  clave: string;
  consumo: string;
  anomalia: string;
  coordenadas_cliente: Coordenadas;
  estado: EstadoCliente;
  otro_transformador: OtroTransformador;
  fotos: FotosCliente;
  serie_medidor: number;
}

export interface ClienteNuevo {
  nombre: string;
  direccion: string;
  medidor: string;
  clave?: string;
  coordenadas_cliente: Coordenadas;
  estado: {
    valor: 'Identificado' | 'eliminado';
    fecha: string; // ISO
  };
  fotos: FotosCliente;
}

export interface Inspector {
  id: string;
  nombre: string;
  correo: string;
}

// Main Transformer type
export interface Transformer {
  id_transformador: string;
  capacidad: string;
  macromedidor: string;
  clientes_asociados: number;
  coordenadas_transformador: Coordenadas;
  estado: Estado;
  fotos_transformador: FotosTransformador;
  clientes: Cliente[];
  clientes_nuevos: ClienteNuevo[];
  inspector: Inspector;
  amarre_completado: boolean;
}

// Type used in the application, including the Firestore document ID
export type TransformerWithId = Transformer & { id: string };
