import { useState } from "react";
import * as Icons from "../helpers/Icons";
import { DOCUMENT_TYPES } from "../helpers/constants";
import { createSpeaker, updateSpeaker, deleteSpeaker } from "../services/speakerService";
import { addToast } from "./Toast";
import { Modal } from "./Modal";
import { PhoneCountryInput, formatPhoneWithFlag } from "./PhoneCountryInput";

export function SpeakersModule({ speakers = [], currentUser, onRefresh }) {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formData, setFormData] = useState({
    nombre: "",
    tipoDocumento: "CC",
    identificacion: "",
    telefono: "",
    correo: "",
    institucion: "",
    especialidad: "",
  });

  const [initialSnapshot, setInitialSnapshot] = useState("");

  const isAdmin = currentUser?.rol === "admin";

  const handleOpenNew = () => {
    setEditingId(null);
    setFormError("");
    setFieldErrors({});
    const initial = {
      nombre: "",
      tipoDocumento: "CC",
      identificacion: "",
      telefono: "",
      correo: "",
      institucion: "",
      especialidad: "",
    };
    setFormData(initial);
    setInitialSnapshot(JSON.stringify(initial));
    setShowModal(true);
  };

  const handleOpenEdit = (s) => {
    setEditingId(s.id);
    setFormError("");
    setFieldErrors({});
    const initial = {
      nombre: s.nombre || "",
      tipoDocumento: s.tipoDocumento || "CC",
      identificacion: s.identificacion || "",
      telefono: s.telefono || "",
      correo: s.correo || "",
      institucion: s.institucion || "",
      especialidad: s.especialidad || "",
    };
    setFormData(initial);
    setInitialSnapshot(JSON.stringify(initial));
    setShowModal(true);
  };

  const isDirty = showModal && initialSnapshot !== "" && JSON.stringify(formData) !== initialSnapshot;

  const updateField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const errors = {};
    const missing = [];
    if (!formData.nombre.trim()) {
      errors.nombre = "Ingresa el nombre completo.";
      missing.push("Nombre Completo");
    }
    if (!formData.tipoDocumento) {
      errors.tipoDocumento = "Selecciona el tipo de documento.";
      missing.push("Tipo de Documento");
    }
    if (!formData.identificacion.trim()) {
      errors.identificacion = "Ingresa el número de documento.";
      missing.push("Número de Documento");
    }
    if (!formData.institucion.trim()) {
      errors.institucion = "Ingresa la institución o empresa.";
      missing.push("Institución o Empresa");
    }
    if (!formData.telefono.trim()) {
      errors.telefono = "Ingresa el teléfono de contacto.";
      missing.push("Teléfono de Contacto");
    }
    if (!formData.correo.trim()) {
      errors.correo = "Ingresa el correo electrónico.";
      missing.push("Correo Electrónico");
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError(`Faltan campos obligatorios por completar: ${missing.join(", ")}.`);
      return;
    }

    setFieldErrors({});
    try {
      if (editingId) {
        await updateSpeaker(editingId, formData, currentUser);
        addToast("Información del participante externo actualizada.");
      } else {
        await createSpeaker(formData, currentUser);
        addToast("Participante externo registrado con éxito.");
      }
      setShowModal(false);
      onRefresh();
    } catch (err) {
      setFormError(err.message);
      addToast(err.message, "error");
    }
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`¿Eliminar al conferencista "${s.nombre}"?`)) return;
    try {
      await deleteSpeaker(s.id, s.nombre, currentUser);
      addToast("Participante externo eliminado.");
      onRefresh();
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  const filtered = speakers.filter((s) => {
    const q = search.toLowerCase();
    return (
      !q ||
      (s.nombre || "").toLowerCase().includes(q) ||
      (s.tipoDocumento || "").toLowerCase().includes(q) ||
      (s.identificacion || "").toLowerCase().includes(q) ||
      (s.institucion || "").toLowerCase().includes(q) ||
      (s.especialidad || "").toLowerCase().includes(q)
    );
  });

  const isAlphaDoc = formData.tipoDocumento === "PA" || formData.tipoDocumento === "CE";

  return (
    <div className="fade-in">
      {/* Barra de Búsqueda y Registro (RF005.1 - RF005.3) */}
      <div className="filters-bar" style={{ justifyContent: "space-between" }}>
        <div style={{ position: "relative", minWidth: 280, flex: 1, maxWidth: 420 }}>
          <Icons.Search
            size={16}
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
            }}
          />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: 36 }}
            placeholder="Buscar por nombre, documento, institución o especialidad..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button className="btn btn-primary" onClick={handleOpenNew}>
          <Icons.Plus size={16} /> Nuevo Participante Externo
        </button>
      </div>

      <div className="table-container">
        <div className="table-header">
          <h3>Conferencistas y Participantes Externos ({filtered.length})</h3>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <Icons.Mic size={48} />
            <p>No hay participantes externos registrados.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Identificación</th>
                  <th>Institución / Empresa</th>
                  <th>Especialidad</th>
                  <th>Teléfono</th>
                  <th>Correo</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>{s.nombre}</td>
                    <td>
                      {s.identificacion ? (
                        <>
                          {s.tipoDocumento && (
                            <span className="badge badge-gray" style={{ marginRight: 6 }}>
                              {s.tipoDocumento}
                            </span>
                          )}
                          {s.identificacion}
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>{s.institucion || "—"}</td>
                    <td>{s.especialidad || "—"}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{formatPhoneWithFlag(s.telefono)}</td>
                    <td style={{ fontSize: 13 }}>{s.correo || "—"}</td>
                    <td>
                      <div className="actions-cell">
                        <button
                          className="btn btn-sm btn-secondary"
                          title="Editar participante (RF005.2)"
                          onClick={() => handleOpenEdit(s)}
                        >
                          <Icons.Edit size={14} />
                        </button>
                        {isAdmin && (
                          <button
                            className="btn btn-sm btn-danger"
                            title="Eliminar participante"
                            onClick={() => handleDelete(s)}
                          >
                            <Icons.Trash size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        show={showModal}
        onClose={() => setShowModal(false)}
        isDirty={isDirty}
        title={editingId ? "Editar Participante Externo (RF005.2)" : "Registrar Participante Externo (RF005.1)"}
      >
        {(requestClose) => (
        <form onSubmit={handleSubmit} noValidate>
          {formError && (
            <div className="login-error" style={{ marginBottom: 14 }}>
              {formError}
            </div>
          )}

          <div className="form-group">
            <label>Nombre Completo *</label>
            <input
              type="text"
              className={`form-control ${fieldErrors.nombre ? "is-invalid" : ""}`}
              required
              value={formData.nombre}
              onChange={(e) => updateField("nombre", e.target.value)}
              placeholder="Ej. Dr. Alan Turing"
            />
            {fieldErrors.nombre && <div className="field-error">{fieldErrors.nombre}</div>}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="form-group">
              <label>Tipo de Documento *</label>
              <select
                className={`form-control ${fieldErrors.tipoDocumento ? "is-invalid" : ""}`}
                value={formData.tipoDocumento}
                onChange={(e) => updateField("tipoDocumento", e.target.value)}
              >
                {DOCUMENT_TYPES.map((dt) => (
                  <option key={dt.value} value={dt.value}>
                    {dt.label}
                  </option>
                ))}
              </select>
              {fieldErrors.tipoDocumento && <div className="field-error">{fieldErrors.tipoDocumento}</div>}
            </div>

            <div className="form-group">
              <label>Número de Documento *</label>
              <input
                type="text"
                className={`form-control ${fieldErrors.identificacion ? "is-invalid" : ""}`}
                required
                value={formData.identificacion}
                onChange={(e) => {
                  const val = isAlphaDoc
                    ? e.target.value.replace(/[^A-Za-z0-9\-]/g, "").toUpperCase()
                    : e.target.value.replace(/[^0-9]/g, "");
                  updateField("identificacion", val);
                }}
                placeholder={isAlphaDoc ? "Ej. AB123456" : "Ej. 1090123456"}
              />
              {fieldErrors.identificacion && <div className="field-error">{fieldErrors.identificacion}</div>}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="form-group">
              <label>Institución o Empresa *</label>
              <input
                type="text"
                className={`form-control ${fieldErrors.institucion ? "is-invalid" : ""}`}
                required
                value={formData.institucion}
                onChange={(e) => updateField("institucion", e.target.value)}
                placeholder="Ej. Google Research / Universidad"
              />
              {fieldErrors.institucion && <div className="field-error">{fieldErrors.institucion}</div>}
            </div>
            <div className="form-group">
              <label>Especialidad / Área de Conocimiento</label>
              <input
                type="text"
                className="form-control"
                value={formData.especialidad}
                onChange={(e) => updateField("especialidad", e.target.value)}
                placeholder="Ej. Inteligencia Artificial"
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="form-group">
              <label>Teléfono de Contacto *</label>
              <PhoneCountryInput
                required
                hasError={!!fieldErrors.telefono}
                value={formData.telefono}
                onChange={(val) => updateField("telefono", val)}
                placeholder="3001234567"
              />
              {fieldErrors.telefono && <div className="field-error">{fieldErrors.telefono}</div>}
            </div>
            <div className="form-group">
              <label>Correo Electrónico *</label>
              <input
                type="email"
                className={`form-control ${fieldErrors.correo ? "is-invalid" : ""}`}
                required
                value={formData.correo}
                onChange={(e) => updateField("correo", e.target.value)}
                placeholder="conferencista@entidad.org"
              />
              {fieldErrors.correo && <div className="field-error">{fieldErrors.correo}</div>}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
            <button type="button" className="btn btn-secondary" onClick={requestClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              {editingId ? "Guardar Cambios" : "Registrar Participante"}
            </button>
          </div>
        </form>
        )}
      </Modal>
    </div>
  );
}
