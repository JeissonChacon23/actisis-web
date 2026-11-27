// Tipos de actividades según Acuerdo CNA y lineamientos del Programa
export const ACTIVITY_TYPES = [
  "Académica",
  "Autoevaluación",
  "Investigación",
  "Extensión",
  "Capacitación",
  "Otros"
];

// Tipos de documento para conferencistas y participantes externos
export const DOCUMENT_TYPES = [
  { value: "CC", label: "Cédula de Ciudadanía (CC)" },
  { value: "CE", label: "Cédula de Extranjería / Identidad (CE)" },
  { value: "PA", label: "Pasaporte (PA)" },
  { value: "TI", label: "Tarjeta de Identidad (TI)" }
];

// Horas (00-23) y minutos (00-59) para selector de horario militar (manual y scroll)
export const HOURS_24 = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
export const MINUTES_60 = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

// Indicativos telefónicos internacionales con bandera
export const COUNTRY_DIAL_CODES = [
  { code: "CO", dial: "+57", name: "Colombia", flag: "🇨🇴" },
  { code: "VE", dial: "+58", name: "Venezuela", flag: "🇻🇪" },
  { code: "US", dial: "+1", name: "Estados Unidos", flag: "🇺🇸" },
  { code: "CA", dial: "+1", name: "Canadá", flag: "🇨🇦" },
  { code: "MX", dial: "+52", name: "México", flag: "🇲🇽" },
  { code: "ES", dial: "+34", name: "España", flag: "🇪🇸" },
  { code: "DE", dial: "+49", name: "Alemania", flag: "🇩🇪" },
  { code: "AR", dial: "+54", name: "Argentina", flag: "🇦🇷" },
  { code: "BO", dial: "+591", name: "Bolivia", flag: "🇧🇴" },
  { code: "BR", dial: "+55", name: "Brasil", flag: "🇧🇷" },
  { code: "CL", dial: "+56", name: "Chile", flag: "🇨🇱" },
  { code: "CR", dial: "+506", name: "Costa Rica", flag: "🇨🇷" },
  { code: "CU", dial: "+53", name: "Cuba", flag: "🇨🇺" },
  { code: "EC", dial: "+593", name: "Ecuador", flag: "🇪🇨" },
  { code: "SV", dial: "+503", name: "El Salvador", flag: "🇸🇻" },
  { code: "GT", dial: "+502", name: "Guatemala", flag: "🇬🇹" },
  { code: "HN", dial: "+504", name: "Honduras", flag: "🇭🇳" },
  { code: "NI", dial: "+505", name: "Nicaragua", flag: "🇳🇮" },
  { code: "PA", dial: "+507", name: "Panamá", flag: "🇵🇦" },
  { code: "PY", dial: "+595", name: "Paraguay", flag: "🇵🇾" },
  { code: "PE", dial: "+51", name: "Perú", flag: "🇵🇪" },
  { code: "PR", dial: "+1787", name: "Puerto Rico", flag: "🇵🇷" },
  { code: "DO", dial: "+1809", name: "República Dominicana", flag: "🇩🇴" },
  { code: "UY", dial: "+598", name: "Uruguay", flag: "🇺🇾" },
  { code: "FR", dial: "+33", name: "Francia", flag: "🇫🇷" },
  { code: "GB", dial: "+44", name: "Reino Unido", flag: "🇬🇧" },
  { code: "IT", dial: "+39", name: "Italia", flag: "🇮🇹" },
  { code: "PT", dial: "+351", name: "Portugal", flag: "🇵🇹" },
  { code: "NL", dial: "+31", name: "Países Bajos", flag: "🇳🇱" },
  { code: "BE", dial: "+32", name: "Bélgica", flag: "🇧🇪" },
  { code: "CH", dial: "+41", name: "Suiza", flag: "🇨🇭" },
  { code: "AT", dial: "+43", name: "Austria", flag: "🇦🇹" },
  { code: "SE", dial: "+46", name: "Suecia", flag: "🇸🇪" },
  { code: "NO", dial: "+47", name: "Noruega", flag: "🇳🇴" },
  { code: "DK", dial: "+45", name: "Dinamarca", flag: "🇩🇰" },
  { code: "FI", dial: "+358", name: "Finlandia", flag: "🇫🇮" },
  { code: "IE", dial: "+353", name: "Irlanda", flag: "🇮🇪" },
  { code: "PL", dial: "+48", name: "Polonia", flag: "🇵🇱" },
  { code: "CZ", dial: "+420", name: "República Checa", flag: "🇨🇿" },
  { code: "RU", dial: "+7", name: "Rusia", flag: "🇷🇺" },
  { code: "UA", dial: "+380", name: "Ucrania", flag: "🇺🇦" },
  { code: "GR", dial: "+30", name: "Grecia", flag: "🇬🇷" },
  { code: "TR", dial: "+90", name: "Turquía", flag: "🇹🇷" },
  { code: "IL", dial: "+972", name: "Israel", flag: "🇮🇱" },
  { code: "AE", dial: "+971", name: "Emiratos Árabes Unidos", flag: "🇦🇪" },
  { code: "IN", dial: "+91", name: "India", flag: "🇮🇳" },
  { code: "CN", dial: "+86", name: "China", flag: "🇨🇳" },
  { code: "JP", dial: "+81", name: "Japón", flag: "🇯🇵" },
  { code: "KR", dial: "+82", name: "Corea del Sur", flag: "🇰🇷" },
  { code: "SG", dial: "+65", name: "Singapur", flag: "🇸🇬" },
  { code: "AU", dial: "+61", name: "Australia", flag: "🇦🇺" },
  { code: "NZ", dial: "+64", name: "Nueva Zelanda", flag: "🇳🇿" },
  { code: "ZA", dial: "+27", name: "Sudáfrica", flag: "🇿🇦" },
];

// Semestres académicos activos e históricos
export const SEMESTERS = [
  "2024-1",
  "2024-2",
  "2025-1",
  "2025-2",
  "2026-1",
  "2026-2"
];

// Modalidades de movilidad
export const MOBILITY_TYPES = [
  "Nacional",
  "Internacional",
  "Virtual",
  "N/A"
];

// Nombres de meses y días para la vista de Calendario
export const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

export const MONTHS_SHORT = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
];

export const DAYS_NAMES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
