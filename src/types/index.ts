// ── Types ──────────────────────────────────────────────────────────────────

export interface Spec {
  motor?: string;
  potencia?: string;
  torque?: string;
  peso?: string;
  tanque?: string;
  asiento?: string;
  frenos?: string;
  neumaticos?: string;
  transmision?: string;
}

export interface Moto {
  id: string;
  nombre: string;
  categoria: string;
  precio: number;
  precioPatentada?: number;
  cilindrada?: number;
  planHonda?: boolean;
  tasaCero?: boolean;
  /** false = no se muestra en la web */
  publicada?: boolean;
  imagen: string;
  imagenes?: string[];
  slogan: string;
  descripcion: string;
  specs: Spec;
  colores: string[];
  stock: boolean;
  nuevo: boolean;
  destacado: boolean;
  garantia?: string;
  consumo?: string;
}

export interface Categoria {
  id: string;
  nombre: string;
  descripcion: string;
  icono: string;
  color: string;
}

export interface Horarios {
  lunesViernes: string;
  sabado: string;
  domingo: string;
}

export interface Concesionaria {
  nombre: string;
  slogan: string;
  descripcion: string;
  direccion: string;
  telefono: string;
  whatsapp: string;
  email: string;
  horarios: Horarios;
  redesSociales: { instagram: string; facebook: string; youtube: string };
  coordenadas: { lat: number; lng: number };
  garantia: string;
  anioFundacion: number;
}

export interface HeroSlide {
  modeloId: string;
  titulo: string;
  subtitulo: string;
  descripcion: string;
  imagen: string;
  eyebrow: string;
  eyebrowColor: string;
  ctaPrimario: string;
  ctaSecundario: string;
  ctaSecundarioUrl: string;
}

export interface Financiacion {
  tasaAnual: number;
  anticipo: number;
  cuotas: number[];
  requisitos: string[];
}

export interface Servicio {
  nombre: string;
  descripcion: string;
}

export interface Config {
  concesionaria: Concesionaria;
  heroSlides: HeroSlide[];
  financiacion: Financiacion;
  postventa: { servicios: Servicio[] };
  boutique: { categorias: Categoria[] };
}

export interface ItemBoutique {
  id: string;
  nombre: string;
  categoria: string;
  descripcion: string;
  precio: number;
  imagen: string;
  tallas: string[];
  colores: string[];
  stock: boolean;
  nuevo: boolean;
  destacado: boolean;
  tags?: string[];
}

export interface DataState {
  motos: Moto[];
  categorias: Categoria[];
  itemsBoutique: ItemBoutique[];
  config: Config | null;
  loading: boolean;
  error: string | null;
}

export interface Combo {
  id: string;
  nombre: string;
  items: string[];
  foto?: string;
  publicado: boolean;
}
