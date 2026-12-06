import { useState, useEffect, useRef } from "react";
import { Modal } from "./Modal";
import { ACTIVITY_TYPES, SEMESTERS, MOBILITY_TYPES, HOURS_24, MINUTES_60 } from "../helpers/constants";
import { toInputDate, getSemesterForDate } from "../helpers/formatters";
import { validateDateInSemester, isValidDriveUrl } from "../helpers/validators";

function TimeScrollInput({ value, onChange, hasError = false, labelPrefix = "Hora" }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const [rawH, rawM] = value ? value.split(":") : ["", ""];
  const [hh, setHh] = useState(rawH || "");
  const [mm, setMm] = useState(rawM || "");

  useEffect(() => {
    const [nextH, nextM] = value ? value.split(":") : ["", ""];
    setHh(nextH || "");
    setMm(nextM || "");
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const emitTime = (nextH, nextM) => {
    if (nextH === "" && nextM === "") {
      onChange("");
      return;
    }
    const hVal = nextH !== "" ? String(Math.min(23, Math.max(0, parseInt(nextH, 10) || 0))).padStart(2, "0") : "00";
    const mVal = nextM !== "" ? String(Math.min(59, Math.max(0, parseInt(nextM, 10) || 0))).padStart(2, "0") : "00";
    onChange(`${hVal}:${mVal}`);
  };

  const stepHour = (delta) => {
    const cur = hh === "" ? (delta > 0 ? 7 : 8) : parseInt(hh, 10);
    const next = (cur + delta + 24) % 24;
    const padded = String(next).padStart(2, "0");
    const mVal = mm === "" ? "00" : mm;
    setHh(padded);
    setMm(mVal);
    onChange(`${padded}:${mVal}`);
  };

  const stepMinute = (delta) => {
    const cur = mm === "" ? 0 : parseInt(mm, 10);
    const next = (cur + delta + 60) % 60;
    const padded = String(next).padStart(2, "0");
    const hVal = hh === "" ? "08" : hh;
    setHh(hVal);
    setMm(padded);
    onChange(`${hVal}:${padded}`);
  };

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
      <div
        className={`form-control ${hasError ? "is-invalid" : ""}`}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "0 12px",
          height: 44,
        }}
      >
        <input
          type="text"
          inputMode="numeric"
          maxLength={2}
          aria-label={`${labelPrefix} - horas`}
          placeholder="HH"
          value={hh}
          onChange={(e) => {
            const digits = e.target.value.replace(/[^0-9]/g, "").slice(0, 2);
            if (digits !== "" && parseInt(digits, 10) > 23) return;
            setHh(digits);
            if (digits.length === 2) {
              emitTime(digits, mm || "00");
            } else if (digits === "" && mm === "") {
              onChange("");
            }
          }}
          onBlur={() => {
            if (hh !== "") emitTime(hh, mm || "00");
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") { e.preventDefault(); stepHour(1); }
            if (e.key === "ArrowDown") { e.preventDefault(); stepHour(-1); }
          }}
          onWheel={(e) => {
            e.preventDefault();
            stepHour(e.deltaY < 0 ? 1 : -1);
          }}
          style={{
            width: 44,
            border: "none",
            background: "transparent",
            textAlign: "center",
            fontSize: 14,
            fontWeight: 600,
            color: "var(--text-primary)",
            outline: "none",
          }}
        />
        <span style={{ fontWeight: 700, color: "var(--text-muted)" }}>:</span>
        <input
          type="text"
          inputMode="numeric"
          maxLength={2}
          aria-label={`${labelPrefix} - minutos`}
          placeholder="MM"
          value={mm}
          onChange={(e) => {
            const digits = e.target.value.replace(/[^0-9]/g, "").slice(0, 2);
            if (digits !== "" && parseInt(digits, 10) > 59) return;
            setMm(digits);
            if (digits.length === 2) {
              emitTime(hh || "08", digits);
            } else if (hh === "" && digits === "") {
              onChange("");
            }
          }}
          onBlur={() => {
            if (mm !== "") emitTime(hh || "08", mm);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") { e.preventDefault(); stepMinute(1); }
            if (e.key === "ArrowDown") { e.preventDefault(); stepMinute(-1); }
          }}
          onWheel={(e) => {
            e.preventDefault();
            stepMinute(e.deltaY < 0 ? 1 : -1);
          }}
          style={{
            width: 44,
            border: "none",
            background: "transparent",
            textAlign: "center",
            fontSize: 14,
            fontWeight: 600,
            color: "var(--text-primary)",
            outline: "none",
          }}
        />
        <span style={{ fontSize: 11, color: "var(--text-muted)", marginLeft: "auto" }}>24h</span>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          title="Abrir selector de hora y minutos"
          aria-label="Abrir selector de hora y minutos"
          style={{
            border: "none",
            background: "transparent",
            color: "var(--text-secondary)",
            padding: 4,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </div>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            zIndex: 50,
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            boxShadow: "var(--shadow)",
            padding: 8,
            width: 210,
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textAlign: "center", marginBottom: 4 }}>
                Hora (00–23)
              </div>
              <div style={{ maxHeight: 168, overflowY: "auto", display: "flex", flexDirection: "column", gap: 2 }}>
                {HOURS_24.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => {
                      const nextM = mm || "00";
                      setHh(h);
                      setMm(nextM);
                      onChange(`${h}:${nextM}`);
                    }}
                    style={{
                      border: "none",
                      borderRadius: 6,
                      padding: "5px 0",
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: hh === h ? 700 : 500,
                      background: hh === h ? "var(--ufps-red)" : "transparent",
                      color: hh === h ? "#fff" : "var(--text-primary)",
                    }}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textAlign: "center", marginBottom: 4 }}>
                Min (00–59)
              </div>
              <div style={{ maxHeight: 168, overflowY: "auto", display: "flex", flexDirection: "column", gap: 2 }}>
                {MINUTES_60.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      const nextH = hh || "08";
                      setHh(nextH);
                      setMm(m);
                      onChange(`${nextH}:${m}`);
                    }}
                    style={{
                      border: "none",
                      borderRadius: 6,
                      padding: "5px 0",
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: mm === m ? 700 : 500,
                      background: mm === m ? "var(--ufps-red)" : "transparent",
                      color: mm === m ? "#fff" : "var(--text-primary)",
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, paddingTop: 6, borderTop: "1px solid var(--border)" }}>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => {
                setHh("");
                setMm("");
                onChange("");
                setOpen(false);
              }}
            >
              Limpiar
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => setOpen(false)}
            >
              Listo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function parseHorario(horarioStr) {
  if (!horarioStr || typeof horarioStr !== "string") {
    return { horaInicio: "", horaFin: "" };
  }
  const matches = horarioStr.match(/\b(\d{1,2}:\d{2})\b/g);
  if (!matches || matches.length === 0) {
    return { horaInicio: "", horaFin: "" };
  }
  const pad = (t) => {
    const [h, m] = t.split(":");
    return `${String(parseInt(h, 10)).padStart(2, "0")}:${m}`;
  };
  return {
    horaInicio: pad(matches[0]),
    horaFin: matches[1] ? pad(matches[1]) : "",
  };
}

function resolveDefaultSemester(dateStr) {
  const computed = getSemesterForDate(dateStr);
  return SEMESTERS.includes(computed) ? computed : SEMESTERS[SEMESTERS.length - 1];
}

export function ActivityFormModal({
  show,
  onClose,
  onSave,
  activity = null,
  initialDate = null,
  user,
  docentes = [],
  speakers = [],
  agreements = [],
}) {
  const todayStr = new Date().toISOString().split("T")[0];
  const [formData, setFormData] = useState({
    nombre: "",
    fechaInicio: todayStr,
    fechaFin: todayStr,
    horaInicio: "",
    horaFin: "",
    tipo: ACTIVITY_TYPES[0],
    semestre: resolveDefaultSemester(todayStr),
    tematica: "",
    descripcion: "",
    lugar: "",
    movilidad: "N/A",
    conferencistaId: "",
    convenioId: "",
    driveFolderLink: "",
    descripcionEvidencia: "",
    docenteId: "",
    publica: true,
  });

  const [hasSpeaker, setHasSpeaker] = useState(false);
  const [hasAgreement, setHasAgreement] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [initialSnapshot, setInitialSnapshot] = useState("");
  const errorRef = useRef(null);

  const isAdmin = user?.rol === "admin";
  const isEditing = !!activity;

  useEffect(() => {
    if (!show) return;
    if (activity) {
      const parsedTime = parseHorario(activity.horario);
      const startStr = toInputDate(activity.fechaInicio) || todayStr;
      const initialForm = {
        nombre: activity.nombre || "",
        fechaInicio: startStr,
        fechaFin: toInputDate(activity.fechaFin || activity.fechaInicio) || startStr,
        horaInicio: parsedTime.horaInicio,
        horaFin: parsedTime.horaFin,
        tipo: activity.tipo || ACTIVITY_TYPES[0],
        semestre: activity.semestre || resolveDefaultSemester(startStr),
        tematica: activity.tematica || "",
        descripcion: activity.descripcion || "",
        lugar: activity.lugar || "",
        movilidad: activity.movilidad || "N/A",
        conferencistaId: activity.conferencistaId || "",
        convenioId: activity.convenioId || "",
        driveFolderLink: activity.driveFolderLink || "",
        descripcionEvidencia: activity.descripcionEvidencia || "",
        docenteId: activity.docenteId || "",
        publica: activity.publica !== undefined ? activity.publica : true,
      };
      const initSpeaker = !!activity.conferencistaId;
      const initAgreement = !!activity.convenioId;
      setFormData(initialForm);
      setHasSpeaker(initSpeaker);
      setHasAgreement(initAgreement);
      setInitialSnapshot(JSON.stringify({ formData: initialForm, hasSpeaker: initSpeaker, hasAgreement: initAgreement }));
    } else {
      const defaultDate = initialDate || new Date().toISOString().split("T")[0];
      const initialForm = {
        nombre: "",
        fechaInicio: defaultDate,
        fechaFin: defaultDate,
        horaInicio: "",
        horaFin: "",
        tipo: ACTIVITY_TYPES[0],
        semestre: resolveDefaultSemester(defaultDate),
        tematica: "",
        descripcion: "",
        lugar: "",
        movilidad: "N/A",
        conferencistaId: "",
        convenioId: "",
        driveFolderLink: "",
        descripcionEvidencia: "",
        docenteId: isAdmin ? "" : user?.uid,
        publica: true,
      };
      setFormData(initialForm);
      setHasSpeaker(false);
      setHasAgreement(false);
      setInitialSnapshot(JSON.stringify({ formData: initialForm, hasSpeaker: false, hasAgreement: false }));
    }
    setError("");
    setFieldErrors({});
  }, [activity, initialDate, show, isAdmin, user]);

  const isDirty =
    show &&
    initialSnapshot !== "" &&
    JSON.stringify({ formData, hasSpeaker, hasAgreement }) !== initialSnapshot;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => {
      const next = {
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      };
      // Al cambiar fechaInicio, sincronizar fechaFin si estaba igual o anterior, y ajustar semestre si aplica
      if (name === "fechaInicio" && value) {
        if (!prev.fechaFin || prev.fechaFin === prev.fechaInicio || prev.fechaFin < value) {
          next.fechaFin = value;
        }
        const suggestedSem = getSemesterForDate(value);
        if (SEMESTERS.includes(suggestedSem)) {
          next.semestre = suggestedSem;
        }
      }
      return next;
    });

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const errors = {};
    const missingLabels = [];

    if (!formData.nombre.trim()) {
      errors.nombre = "Ingresa el nombre de la actividad.";
      missingLabels.push("Nombre de la Actividad");
    }

    if (!formData.tipo) {
      errors.tipo = "Selecciona un tipo de actividad.";
      missingLabels.push("Tipo de Actividad");
    }

    if (!formData.semestre) {
      errors.semestre = "Selecciona el semestre académico.";
      missingLabels.push("Semestre Académico");
    }

    if (!formData.fechaInicio) {
      errors.fechaInicio = "Selecciona la fecha de inicio.";
      missingLabels.push("Fecha Inicio");
    }

    if (formData.fechaInicio && formData.fechaFin && formData.fechaFin < formData.fechaInicio) {
      errors.fechaFin = "La fecha de fin no puede ser anterior a la fecha de inicio.";
    }

    if (formData.horaInicio && formData.horaFin && formData.horaFin <= formData.horaInicio) {
      errors.horaFin = "La hora de fin debe ser posterior a la hora de inicio.";
    }

    if (formData.fechaInicio && formData.semestre) {
      const semCheck = validateDateInSemester(formData.fechaInicio, formData.semestre);
      if (!semCheck.valid) {
        errors.semestre = semCheck.error;
      }
    }

    if (formData.driveFolderLink && !isValidDriveUrl(formData.driveFolderLink)) {
      errors.driveFolderLink = "El enlace debe ser una URL válida de Google Drive (drive.google.com).";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (missingLabels.length > 0) {
        setError(`Faltan campos obligatorios por completar: ${missingLabels.join(", ")}.`);
      } else {
        setError(Object.values(errors)[0]);
      }
      setTimeout(() => {
        errorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 0);
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      const horarioStr =
        formData.horaInicio && formData.horaFin
          ? `${formData.horaInicio} - ${formData.horaFin}`
          : formData.horaInicio || "";

      const payload = {
        ...formData,
        horario: horarioStr,
        conferencistaId: hasSpeaker ? formData.conferencistaId : "",
        convenioId: hasAgreement ? formData.convenioId : "",
      };
      delete payload.horaInicio;
      delete payload.horaFin;

      // Resolver nombres de Docente, Conferencista y Convenio para desnormalización rápida
      if (isAdmin && payload.docenteId) {
        const docObj = docentes.find((d) => d.id === payload.docenteId);
        if (docObj) {
          payload.docenteNombre = `${docObj.nombre || ""} ${docObj.apellido || ""}`.trim();
          payload.docenteCodigo = docObj.codigo || "";
        }
      }

      if (payload.conferencistaId) {
        const spkObj = speakers.find((s) => s.id === payload.conferencistaId);
        payload.conferencistaNombre = spkObj
          ? `${spkObj.nombre}${spkObj.institucion ? ` (${spkObj.institucion})` : ""}`
          : "";
      } else {
        payload.conferencistaNombre = "";
      }

      if (payload.convenioId) {
        const agrObj = agreements.find((a) => a.id === payload.convenioId);
        payload.convenioNumero = agrObj ? `${agrObj.numero} - ${agrObj.empresa}` : "";
      } else {
        payload.convenioNumero = "";
      }

      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message || "Error al guardar la actividad.");
      setTimeout(() => {
        errorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 0);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      show={show}
      onClose={onClose}
      isDirty={isDirty}
      title={isEditing ? "Editar Actividad" : "Registrar Nueva Actividad"}
      maxWidth="740px"
      footer={(requestClose) => (
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button type="button" className="btn btn-secondary" onClick={requestClose} disabled={saving}>
            Cancelar
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? "Guardando..." : isEditing ? "Guardar Cambios" : "Registrar Actividad"}
          </button>
        </div>
      )}
    >
      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <div ref={errorRef} className="login-error" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}

        {/* Alerta de Regla AC08 para docentes */}
        {!isAdmin && isEditing && activity?.estado === "aprobada" && (
          <div style={{ background: "var(--warning-soft)", borderLeft: "4px solid var(--warning)", padding: 10, borderRadius: 6, marginBottom: 14, fontSize: 13, color: "var(--warning)" }}>
            ⚠️ <strong>Aviso de Re-evaluación (Regla AC08):</strong> Esta actividad se encuentra aprobada. Al editarla, retornará automáticamente al estado <em>"Pendiente de Aprobación"</em> para ser revisada por la dirección del programa.
          </div>
        )}

        <div className="form-group">
          <label>Nombre de la Actividad *</label>
          <input
            type="text"
            name="nombre"
            className={`form-control ${fieldErrors.nombre ? "is-invalid" : ""}`}
            value={formData.nombre}
            onChange={handleChange}
            placeholder="Ej. Conferencia Internacional de Inteligencia Artificial"
            required
          />
          {fieldErrors.nombre && <div className="field-error">{fieldErrors.nombre}</div>}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          <div className="form-group">
            <label>Tipo de Actividad *</label>
            <select
              name="tipo"
              className={`form-control ${fieldErrors.tipo ? "is-invalid" : ""}`}
              value={formData.tipo}
              onChange={handleChange}
            >
              {ACTIVITY_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {fieldErrors.tipo && <div className="field-error">{fieldErrors.tipo}</div>}
          </div>

          <div className="form-group">
            <label>Semestre Académico * (N18)</label>
            <select
              name="semestre"
              className={`form-control ${fieldErrors.semestre ? "is-invalid" : ""}`}
              value={formData.semestre}
              onChange={handleChange}
            >
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {fieldErrors.semestre && <div className="field-error">{fieldErrors.semestre}</div>}
          </div>

          <div className="form-group">
            <label>Movilidad</label>
            <select name="movilidad" className="form-control" value={formData.movilidad} onChange={handleChange}>
              {MOBILITY_TYPES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="form-group">
            <label>Fecha Inicio *</label>
            <input
              type="date"
              name="fechaInicio"
              className={`form-control ${fieldErrors.fechaInicio ? "is-invalid" : ""}`}
              value={formData.fechaInicio}
              onChange={handleChange}
              required
            />
            {fieldErrors.fechaInicio && <div className="field-error">{fieldErrors.fechaInicio}</div>}
          </div>

          <div className="form-group">
            <label>Fecha Fin</label>
            <input
              type="date"
              name="fechaFin"
              className={`form-control ${fieldErrors.fechaFin ? "is-invalid" : ""}`}
              value={formData.fechaFin}
              min={formData.fechaInicio}
              onChange={handleChange}
            />
            {fieldErrors.fechaFin && <div className="field-error">{fieldErrors.fechaFin}</div>}
          </div>
        </div>

        {/* Selector de Horario militar (HH : MM manual o scroll) */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="form-group">
            <label>Hora Inicio (HH : MM)</label>
            <TimeScrollInput
              labelPrefix="Hora Inicio"
              value={formData.horaInicio}
              onChange={(val) => {
                setFormData((prev) => ({ ...prev, horaInicio: val }));
                if (fieldErrors.horaFin) {
                  setFieldErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.horaFin;
                    return copy;
                  });
                }
              }}
            />
          </div>

          <div className="form-group">
            <label>Hora Fin (HH : MM)</label>
            <TimeScrollInput
              labelPrefix="Hora Fin"
              value={formData.horaFin}
              hasError={!!fieldErrors.horaFin}
              onChange={(val) => {
                setFormData((prev) => ({ ...prev, horaFin: val }));
                if (fieldErrors.horaFin) {
                  setFieldErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.horaFin;
                    return copy;
                  });
                }
              }}
            />
            {fieldErrors.horaFin && <div className="field-error">{fieldErrors.horaFin}</div>}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="form-group">
            <label>Temática</label>
            <input
              type="text"
              name="tematica"
              className="form-control"
              value={formData.tematica}
              onChange={handleChange}
              placeholder="Ej. Machine Learning, Autoevaluación CNA"
            />
          </div>

          <div className="form-group">
            <label>Lugar / Espacio</label>
            <input
              type="text"
              name="lugar"
              className="form-control"
              value={formData.lugar}
              onChange={handleChange}
              placeholder="Ej. Auditorio / Sala 201 / Meet"
            />
          </div>
        </div>

        {/* Vinculación opcional desplegable de Conferencista y Convenio (RF003.21 / RF003.22) */}
        <div
          style={{
            background: "var(--bg-input)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            padding: 12,
            marginBottom: 16,
          }}
        >
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap", alignItems: "center" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 0, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={hasSpeaker}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setHasSpeaker(checked);
                  if (!checked) setFormData((prev) => ({ ...prev, conferencistaId: "" }));
                }}
                style={{ width: 16, height: 16, accentColor: "var(--ufps-red)" }}
              />
              ¿Vincular Conferencista / Participante Externo?
            </label>

            <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 0, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={hasAgreement}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setHasAgreement(checked);
                  if (!checked) setFormData((prev) => ({ ...prev, convenioId: "" }));
                }}
                style={{ width: 16, height: 16, accentColor: "var(--ufps-red)" }}
              />
              ¿Vincular Convenio Institucional?
            </label>
          </div>

          {(hasSpeaker || hasAgreement) && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: hasSpeaker && hasAgreement ? "1fr 1fr" : "1fr",
                gap: 12,
                marginTop: 12,
              }}
            >
              {hasSpeaker && (
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Conferencista / Participante Externo (RF005)</label>
                  <select
                    name="conferencistaId"
                    className="form-control"
                    value={formData.conferencistaId}
                    onChange={handleChange}
                  >
                    <option value="">-- Ninguno --</option>
                    {speakers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nombre} {s.institucion ? `(${s.institucion})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {hasAgreement && (
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Convenio Institucional Vinculado (RF004)</label>
                  <select
                    name="convenioId"
                    className="form-control"
                    value={formData.convenioId}
                    onChange={handleChange}
                  >
                    <option value="">-- Ninguno --</option>
                    {agreements.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.numero} — {a.empresa}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Soporte de Google Drive y Descripción de Evidencia (AD-CCA-07_03 / RF003.15 / RF003.16) */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="form-group">
            <label>📁 Enlace Google Drive de Evidencias (opcional)</label>
            <input
              type="url"
              name="driveFolderLink"
              className={`form-control ${fieldErrors.driveFolderLink ? "is-invalid" : ""}`}
              value={formData.driveFolderLink}
              onChange={handleChange}
              placeholder="https://drive.google.com/drive/folders/..."
            />
            {fieldErrors.driveFolderLink && <div className="field-error">{fieldErrors.driveFolderLink}</div>}
          </div>

          <div className="form-group">
            <label>Descripción de la Evidencia (opcional)</label>
            <input
              type="text"
              name="descripcionEvidencia"
              className="form-control"
              value={formData.descripcionEvidencia}
              onChange={handleChange}
              placeholder="Ej. Acta de asistencia, registro fotográfico y certificados"
            />
          </div>
        </div>

        {isAdmin && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignItems: "center" }}>
            <div className="form-group">
              <label>Docente Responsable Asignado (RF003.12 / RF003.13)</label>
              <select name="docenteId" className="form-control" value={formData.docenteId} onChange={handleChange}>
                <option value="">-- Asignar a mí mismo ({user?.nombre}) --</option>
                {docentes.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nombre} {d.apellido} (Cód. {d.codigo})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 18 }}>
              <input
                type="checkbox"
                id="publicaCheck"
                name="publica"
                checked={formData.publica}
                onChange={handleChange}
                style={{ width: 18, height: 18, accentColor: "var(--ufps-red)" }}
              />
              <label htmlFor="publicaCheck" style={{ marginBottom: 0, cursor: "pointer" }}>
                Visible en el portal público de actividades (RF008)
              </label>
            </div>
          </div>
        )}

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Descripción detallada</label>
          <textarea
            name="descripcion"
            className="form-textarea"
            rows="3"
            value={formData.descripcion}
            onChange={handleChange}
            placeholder="Breve resumen de los objetivos y alcance de la actividad..."
          />
        </div>
      </form>
    </Modal>
  );
}
