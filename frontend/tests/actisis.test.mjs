import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  ACTIVITY_TYPES,
  DOCUMENT_TYPES,
  HOURS_24,
  MINUTES_60,
  COUNTRY_DIAL_CODES,
} from "../src/helpers/constants.js";
import {
  typeBadge,
  typeColor,
  typeColorBg,
  getSemesterForDate,
  toInputDate,
} from "../src/helpers/formatters.js";
import {
  validateDateInSemester,
  isValidDriveUrl,
  containsMaliciousPayload,
  validateNumericOnly,
  validateDocumentNumber,
  sanitizeInput,
} from "../src/helpers/validators.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.resolve(__dirname, "../src");

// ─── CR-001: Selector de horario militar (00-23 / 00-59) ───
test("CP-01 [CR-001]: Catálogo de horas militares (00-23) y minutos (00-59) completo", () => {
  assert.equal(HOURS_24.length, 24);
  assert.equal(HOURS_24[0], "00");
  assert.equal(HOURS_24[13], "13");
  assert.equal(HOURS_24[23], "23");

  assert.equal(MINUTES_60.length, 60);
  assert.equal(MINUTES_60[0], "00");
  assert.equal(MINUTES_60[17], "17");
  assert.equal(MINUTES_60[59], "59");
});

test("CP-02 [CR-001]: ActivityFormModal implementa TimeScrollInput manual/scroll y permite horas exactas (ej. 13:17)", () => {
  const code = fs.readFileSync(path.join(srcDir, "components/ActivityFormModal.jsx"), "utf8");
  assert.match(code, /function TimeScrollInput/);
  assert.match(code, /onWheel=/);
  assert.match(code, /ArrowUp/);
  assert.match(code, /HOURS_24/);
  assert.match(code, /MINUTES_60/);
  assert.match(code, /horaFin <= formData\.horaInicio/);
});

// ─── CR-002: Validación por campo, semestre automático y campos opcionales ───
test("CP-03 [CR-002]: Cálculo automático de semestre según fecha (1er y 2do semestre)", () => {
  assert.equal(getSemesterForDate("2026-03-15"), "2026-1");
  assert.equal(getSemesterForDate("2026-06-30"), "2026-1");
  assert.equal(getSemesterForDate("2026-07-01"), "2026-2");
  assert.equal(getSemesterForDate("2026-11-26"), "2026-2");
});

test("CP-04 [CR-002 / N18]: Validación estricta de fecha contra semestre académico", () => {
  assert.equal(validateDateInSemester("2026-11-26", "2026-2").valid, true);
  assert.equal(validateDateInSemester("2026-03-15", "2026-1").valid, true);

  const wrongPeriod = validateDateInSemester("2026-11-26", "2026-1");
  assert.equal(wrongPeriod.valid, false);
  assert.match(wrongPeriod.error, /segundo semestre/i);

  const wrongYear = validateDateInSemester("2025-11-26", "2026-2");
  assert.equal(wrongYear.valid, false);
  assert.match(wrongYear.error, /no coincide con el año/i);
});

test("CP-05 [CR-002]: Validación de enlace Google Drive opcional (AD-CCA-07_03)", () => {
  assert.equal(isValidDriveUrl(""), true);
  assert.equal(isValidDriveUrl("https://drive.google.com/drive/folders/abc123"), true);
  assert.equal(isValidDriveUrl("https://docs.google.com/document/d/xyz"), true);
  assert.equal(isValidDriveUrl("https://malicious-site.example.com/file"), false);
});

test("CP-06 [CR-002]: ActivityFormModal despliega Convenio/Conferencista condicionalmente y muestra errores por campo", () => {
  const code = fs.readFileSync(path.join(srcDir, "components/ActivityFormModal.jsx"), "utf8");
  assert.match(code, /hasSpeaker/);
  assert.match(code, /hasAgreement/);
  assert.match(code, /fieldErrors/);
  assert.match(code, /scrollIntoView/);
});

// ─── CR-003: Categoría "Otros" en Tipos de Actividad ───
test("CP-07 [CR-003]: Categoría 'Otros' disponible en ACTIVITY_TYPES con badge y colores propios", () => {
  assert.ok(ACTIVITY_TYPES.includes("Otros"));
  assert.equal(ACTIVITY_TYPES.length, 6);
  assert.equal(typeBadge("Otros"), "badge-gray");
  assert.equal(typeColor("Otros"), "#475569");
  assert.match(typeColorBg("Otros"), /rgba/);
});

// ─── CR-004: Gestión de actividades desde el Calendario ───
test("CP-08 [CR-004]: CalendarView integra creación, edición, eliminación y fecha local (formatLocalYMD)", () => {
  const calCode = fs.readFileSync(path.join(srcDir, "components/CalendarView.jsx"), "utf8");
  const appCode = fs.readFileSync(path.join(srcDir, "App.jsx"), "utf8");
  assert.match(calCode, /function formatLocalYMD/);
  assert.match(calCode, /deleteActivity/);
  assert.match(calCode, /onNewActivity/);
  assert.match(calCode, /onEditActivity/);
  assert.match(appCode, /initialActivityDate/);
});

// ─── CR-005: Tipo de Documento y soporte alfanumérico de Pasaporte ───
test("CP-09 [CR-005]: Catálogo de tipos de documento incluye CC, CE, PA (Pasaporte) y TI", () => {
  const values = DOCUMENT_TYPES.map((d) => d.value);
  assert.deepEqual(values, ["CC", "CE", "PA", "TI"]);
});

test("CP-10 [CR-005]: validateDocumentNumber acepta pasaportes alfanuméricos y bloquea caracteres especiales", () => {
  // Pasaporte alemán / internacional alfanumérico
  assert.doesNotThrow(() => validateDocumentNumber("C01X00T47", "PA"));
  assert.doesNotThrow(() => validateDocumentNumber("AB-123456", "PA"));
  // Cédula de extranjería alfanumérica
  assert.doesNotThrow(() => validateDocumentNumber("CE987654", "CE"));
  // Cédula de ciudadanía y tarjeta de identidad solo números
  assert.doesNotThrow(() => validateDocumentNumber("1090456789", "CC"));
  assert.doesNotThrow(() => validateDocumentNumber("1090123456", "TI"));

  // Letras en CC deben rechazarse
  assert.throws(() => validateDocumentNumber("1090ABC", "CC"), /solo permite números/i);
  // Caracteres especiales en Pasaporte deben rechazarse (CN2)
  assert.throws(() => validateDocumentNumber("AB123!@#", "PA"), /sin caracteres especiales/i);
});

test("CP-11 [CR-005]: SpeakersModule, UsersModule y RegisterPage soportan tipoDocumento y pasaporte alfanumérico", () => {
  for (const rel of ["components/SpeakersModule.jsx", "components/UsersModule.jsx", "components/RegisterPage.jsx"]) {
    const code = fs.readFileSync(path.join(srcDir, rel), "utf8");
    assert.match(code, /DOCUMENT_TYPES/, `${rel} debe importar DOCUMENT_TYPES`);
    assert.match(code, /tipoDocumento/, `${rel} debe manejar tipoDocumento`);
    assert.match(code, /A-Za-z0-9/, `${rel} debe permitir caracteres alfanuméricos para pasaporte`);
  }
});

// ─── CR-006: Indicativo telefónico internacional con bandera ───
test("CP-12 [CR-006]: Catálogo COUNTRY_DIAL_CODES incluye Colombia (+57), Alemania (+49) y más de 50 países", () => {
  assert.ok(COUNTRY_DIAL_CODES.length >= 50);
  const co = COUNTRY_DIAL_CODES.find((c) => c.code === "CO");
  const de = COUNTRY_DIAL_CODES.find((c) => c.code === "DE");
  assert.equal(co?.dial, "+57");
  assert.equal(de?.dial, "+49");
  assert.ok(de?.flag);
});

test("CP-13 [CR-006]: validateNumericOnly acepta teléfonos con indicativo internacional y rechaza texto inválido", () => {
  assert.doesNotThrow(() => validateNumericOnly("+49 15123456789", "Teléfono"));
  assert.doesNotThrow(() => validateNumericOnly("+57 3001234567", "Teléfono"));
  assert.throws(() => validateNumericOnly("+49 151ABC!", "Teléfono"), /solo permite números/i);
});

test("CP-14 [CR-006]: PhoneCountryInput integrado en Conferencistas, Docentes, Perfil y Registro", () => {
  for (const rel of [
    "components/SpeakersModule.jsx",
    "components/UsersModule.jsx",
    "components/ProfileModule.jsx",
    "components/RegisterPage.jsx",
  ]) {
    const code = fs.readFileSync(path.join(srcDir, rel), "utf8");
    assert.match(code, /PhoneCountryInput/, `${rel} debe usar PhoneCountryInput`);
  }
});

// ─── CR-007: Dashboard compacto, navegable e intercambio de paneles ───
test("CP-15 [CR-007]: Dashboard habilita navegación en las 4 tarjetas y posiciona Próximos Eventos a la izquierda", () => {
  const code = fs.readFileSync(path.join(srcDir, "components/Dashboard.jsx"), "utf8");
  assert.match(code, /onNavigate\("activities"\)/);
  assert.match(code, /onNavigate\("users"\)/);
  assert.match(code, /onNavigate\("agreements"\)/);
  assert.match(code, /onNavigate\("speakers"\)/);
  const posUpcoming = code.indexOf("Próximos Eventos");
  const posChart = code.indexOf("Distribución de Actividades por Tipo");
  assert.ok(posUpcoming > 0 && posChart > 0 && posUpcoming < posChart, "Próximos Eventos debe aparecer antes (izquierda) que Distribución por Tipo");
});

// ─── CR-008: Auditoría CNA (Fecha ISO y Rol) ───
test("CP-16 [CR-008]: AuditModule lee fechaIso/timestamp y usuarioRol para mostrar trazabilidad real", () => {
  const code = fs.readFileSync(path.join(srcDir, "components/AuditModule.jsx"), "utf8");
  assert.match(code, /log\.fechaIso/);
  assert.match(code, /log\.timestamp\?\.toDate/);
  assert.match(code, /log\.usuarioRol/);
});

// ─── Seguridad (SEC6 / SEC7) y formateo de fechas ───
test("CP-17 [SEC6/SEC7]: Bloqueo de inyección SQL y XSS en sanitizador", () => {
  assert.equal(containsMaliciousPayload("' OR 1=1 --"), true);
  assert.equal(containsMaliciousPayload("<script>alert('xss')</script>"), true);
  assert.equal(containsMaliciousPayload("Conferencia de Ingeniería de Software"), false);
  assert.throws(() => sanitizeInput("'; DROP TABLE activities; --"), /no permitidos por seguridad/i);
  assert.equal(sanitizeInput("  Seminario IA 2026  "), "Seminario IA 2026");
});

test("CP-18 [Utilidades]: Conversión de fechas toInputDate consistente", () => {
  assert.equal(toInputDate("2026-11-26T15:00:00Z"), "2026-11-26");
  assert.equal(toInputDate(null), "");
});

// ─── CR-009: Confirmación antes de cerrar modal con datos no guardados ───
test("CP-19 [CR-009]: Modal solicita confirmación al cerrar por clic externo, Escape o Cancelar cuando hay cambios sin guardar", () => {
  const modalCode = fs.readFileSync(path.join(srcDir, "components/Modal.jsx"), "utf8");
  assert.match(modalCode, /isDirty/);
  assert.match(modalCode, /confirmingClose/);
  assert.match(modalCode, /Escape/);
  assert.match(modalCode, /Continuar editando/);
  assert.match(modalCode, /Descartar y salir/);

  for (const rel of [
    "components/ActivityFormModal.jsx",
    "components/SpeakersModule.jsx",
    "components/AgreementsModule.jsx",
    "components/UsersModule.jsx",
    "components/ActivitiesModule.jsx",
  ]) {
    const code = fs.readFileSync(path.join(srcDir, rel), "utf8");
    assert.match(code, /isDirty=\{?isDirty|isDirty=\{!!/, `${rel} debe pasar isDirty al Modal`);
  }
});
