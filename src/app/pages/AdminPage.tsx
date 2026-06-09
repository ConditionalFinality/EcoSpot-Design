import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, X, Save, Flag, CheckCircle, XCircle, Star, ThumbsUp, ThumbsDown } from "lucide-react";
import { toast } from "sonner";
import { reviews as initialReviews, accommodations } from "../data/mockData";

type TabKey = "hospedajes" | "tiposReserva" | "paquetes" | "transporte" | "regiones" | "moderacion";

interface TableItem {
  id: string;
  [key: string]: string;
}

const initialData: Record<TabKey, { columns: { key: string; label: string }[]; rows: TableItem[] }> = {
  hospedajes: {
    columns: [
      { key: "nombre", label: "Nombre" },
      { key: "tipo", label: "Tipo" },
      { key: "ubicacion", label: "Ubicación" },
      { key: "precio", label: "Precio/Noche" },
      { key: "capacidad", label: "Capacidad" },
      { key: "estado", label: "Estado" },
    ],
    rows: [
      { id: "1", nombre: "Posada Sol del Caribe", tipo: "Posada", ubicacion: "Isla Margarita", precio: "$25", capacidad: "12", estado: "Activo" },
      { id: "2", nombre: "Camping Montaña Azul", tipo: "Camping", ubicacion: "Mérida", precio: "$10", capacidad: "30", estado: "Activo" },
      { id: "3", nombre: "Hostel Colonial Center", tipo: "Hostel", ubicacion: "Cartagena", precio: "$18", capacidad: "40", estado: "Activo" },
      { id: "4", nombre: "Posada La Ceiba", tipo: "Posada", ubicacion: "Canaima", precio: "$35", capacidad: "8", estado: "Activo" },
      { id: "5", nombre: "Cabaña Desierto Dorado", tipo: "Cabaña", ubicacion: "Médanos de Coro", precio: "$22", capacidad: "6", estado: "Inactivo" },
    ],
  },
  tiposReserva: {
    columns: [
      { key: "codigo", label: "Código" },
      { key: "nombre", label: "Nombre" },
      { key: "descripcion", label: "Descripción" },
      { key: "requierePago", label: "Requiere Pago" },
    ],
    rows: [
      { id: "1", codigo: "STD", nombre: "Estándar", descripcion: "Reserva regular con confirmación manual", requierePago: "Sí" },
      { id: "2", codigo: "INS", nombre: "Instantánea", descripcion: "Confirmación automática al pagar", requierePago: "Sí" },
      { id: "3", codigo: "GRP", nombre: "Grupal", descripcion: "Para grupos de 10+ personas", requierePago: "Depósito 50%" },
      { id: "4", codigo: "PRO", nombre: "Promocional", descripcion: "Reservas con descuento especial", requierePago: "Sí" },
    ],
  },
  paquetes: {
    columns: [
      { key: "nombre", label: "Nombre" },
      { key: "destino", label: "Destino" },
      { key: "duracion", label: "Duración" },
      { key: "precio", label: "Precio" },
      { key: "estado", label: "Estado" },
    ],
    rows: [
      { id: "1", nombre: "Aventura Andina", destino: "Mérida", duracion: "5D/4N", precio: "$120", estado: "Activo" },
      { id: "2", nombre: "Paraíso Caribeño", destino: "Isla Margarita", duracion: "4D/3N", precio: "$150", estado: "Activo" },
      { id: "3", nombre: "Selva Mágica", destino: "Canaima", duracion: "3D/2N", precio: "$200", estado: "Activo" },
      { id: "4", nombre: "Ruta Colonial", destino: "Cartagena", duracion: "3D/2N", precio: "$95", estado: "Pausado" },
    ],
  },
  transporte: {
    columns: [
      { key: "tipo", label: "Tipo" },
      { key: "ruta", label: "Ruta" },
      { key: "frecuencia", label: "Frecuencia" },
      { key: "costo", label: "Costo" },
    ],
    rows: [
      { id: "1", tipo: "Bus", ruta: "Caracas → Mérida", frecuencia: "Diario", costo: "$15" },
      { id: "2", tipo: "Lancha", ruta: "Puerto La Cruz → Isla Margarita", frecuencia: "3x/día", costo: "$8" },
      { id: "3", tipo: "Colectivo", ruta: "Mérida → Mucuchíes", frecuencia: "Cada 2h", costo: "$3" },
      { id: "4", tipo: "Bus", ruta: "Coro → Médanos", frecuencia: "2x/día", costo: "$5" },
    ],
  },
  regiones: {
    columns: [
      { key: "nombre", label: "Región" },
      { key: "pais", label: "País" },
      { key: "destinos", label: "Destinos" },
      { key: "temporada", label: "Mejor Temporada" },
    ],
    rows: [
      { id: "1", nombre: "Caribe", pais: "Venezuela/Colombia", destinos: "12", temporada: "Dic - Abr" },
      { id: "2", nombre: "Andes", pais: "Venezuela", destinos: "8", temporada: "Jun - Sep" },
      { id: "3", nombre: "Amazonas", pais: "Venezuela", destinos: "5", temporada: "Ene - Mar" },
      { id: "4", nombre: "Occidente", pais: "Venezuela", destinos: "6", temporada: "Nov - Mar" },
    ],
  },
};

const tabLabels: Record<TabKey, string> = {
  hospedajes: "Hospedajes",
  tiposReserva: "Tipos de Reserva",
  paquetes: "Paquetes Turísticos",
  transporte: "Transporte",
  regiones: "Regiones",
  moderacion: "Moderar Reseñas",
};

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("hospedajes");
  const [data, setData] = useState(initialData);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<TableItem | null>(null);
  const [addingNew, setAddingNew] = useState(false);
  const [newValues, setNewValues] = useState<Record<string, string>>({});
  const [reviews, setReviews] = useState(initialReviews);

  const reportedReviews = reviews.filter(r => r.reported);

  const current = data[activeTab];

  const startEdit = (row: TableItem) => {
    setEditingId(row.id);
    setEditValues({ ...row });
  };

  const saveEdit = () => {
    if (!editValues) return;
    setData((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        rows: prev[activeTab].rows.map((r) => (r.id === editValues.id ? editValues : r)),
      },
    }));
    setEditingId(null);
    setEditValues(null);
    toast.success("Registro actualizado");
  };

  const deleteRow = (id: string) => {
    setData((prev) => ({
      ...prev,
      [activeTab]: { ...prev[activeTab], rows: prev[activeTab].rows.filter((r) => r.id !== id) },
    }));
    toast.success("Registro eliminado");
  };

  const addNew = () => {
    const missing = current.columns.some((c) => !newValues[c.key]?.trim());
    if (missing) { toast.error("Completa todos los campos"); return; }
    const newRow: TableItem = { id: `${Date.now()}`, ...newValues };
    setData((prev) => ({
      ...prev,
      [activeTab]: { ...prev[activeTab], rows: [...prev[activeTab].rows, newRow] },
    }));
    setNewValues({});
    setAddingNew(false);
    toast.success("Registro agregado");
  };

  const approveReview = (id: string) => {
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        return { ...r, reported: false, reportReason: undefined, reportedBy: undefined, reportedAt: undefined };
      })
    );
    toast.success("Reseña aprobada. Se ha quitado el reporte");
  };

  const deleteReview = (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    toast.success("Reseña eliminada permanentemente");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="mb-2" style={{ fontSize: "1.75rem", fontWeight: 700 }}>Administración</h1>
      <p className="text-muted-foreground mb-6">Tablas de mantenimiento para la gestión del sistema</p>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(Object.keys(tabLabels) as TabKey[]).map((tab) => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setEditingId(null); setAddingNew(false); }}
            className={`px-4 py-2 rounded-xl border transition-colors relative ${
              activeTab === tab ? "bg-emerald-600 text-white border-emerald-600" : "border-border hover:bg-muted"
            }`}
            style={{ fontSize: "0.85rem" }}
          >
            {tabLabels[tab]}
            {tab === "moderacion" && reportedReviews.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center" style={{ fontSize: "0.7rem", fontWeight: 700 }}>
                {reportedReviews.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Moderation View */}
      {activeTab === "moderacion" ? (
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700 }}>Moderación de Reseñas</h2>
              <p className="text-muted-foreground" style={{ fontSize: "0.8rem" }}>
                {reportedReviews.length} reseña{reportedReviews.length !== 1 ? "s" : ""} reportada{reportedReviews.length !== 1 ? "s" : ""} pendiente{reportedReviews.length !== 1 ? "s" : ""} de revisión
              </p>
            </div>
          </div>

          <div className="p-4 space-y-4">
            {reportedReviews.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Flag className="w-12 h-12 mx-auto mb-3 opacity-40" />
                <p>No hay reseñas reportadas para moderar</p>
              </div>
            ) : (
              reportedReviews.map((review) => {
                const acc = accommodations.find((a) => a.id === review.accommodationId);
                return (
                  <div key={review.id} className="border border-red-300 bg-red-50/30 rounded-xl p-4">
                    <div className="flex items-start gap-4 mb-3">
                      <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center shrink-0" style={{ fontSize: "0.8rem", fontWeight: 700 }}>
                        {review.avatar}
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span style={{ fontWeight: 600 }}>{review.userName}</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <Star key={n} className={`w-3.5 h-3.5 ${n <= review.rating ? "text-amber-500 fill-amber-500" : "text-gray-200"}`} />
                            ))}
                          </div>
                          <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>{review.date}</span>
                        </div>
                        {acc && <p className="text-muted-foreground mb-2" style={{ fontSize: "0.8rem" }}>{acc.name} · {acc.location}</p>}
                        <p style={{ fontSize: "0.9rem" }} className="mb-2">{review.comment}</p>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${review.priceAccuracy ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`} style={{ fontSize: "0.75rem" }}>
                          {review.priceAccuracy ? <ThumbsUp className="w-3 h-3" /> : <ThumbsDown className="w-3 h-3" />}
                          {review.priceAccuracy ? "Precio verificado" : "Precio no coincide"}
                        </span>
                      </div>
                    </div>

                    <div className="bg-red-100 border border-red-200 rounded-lg p-3 mb-3">
                      <div className="flex items-start gap-2">
                        <Flag className="w-4 h-4 text-red-600 mt-0.5" />
                        <div className="flex-1">
                          <p style={{ fontSize: "0.8rem", fontWeight: 600 }} className="text-red-800 mb-1">Motivo del Reporte</p>
                          <p style={{ fontSize: "0.75rem" }} className="text-red-700">{review.reportReason}</p>
                          <p style={{ fontSize: "0.7rem" }} className="text-red-600 mt-1">
                            Reportado por: {review.reportedBy} · {review.reportedAt}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => approveReview(review.id)}
                        className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors"
                        style={{ fontSize: "0.8rem", fontWeight: 600 }}
                      >
                        <CheckCircle className="w-4 h-4" />
                        Aprobar Reseña
                      </button>
                      <button
                        onClick={() => deleteReview(review.id)}
                        className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
                        style={{ fontSize: "0.8rem", fontWeight: 600 }}
                      >
                        <XCircle className="w-4 h-4" />
                        Eliminar Reseña
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* Table */
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 style={{ fontSize: "1.1rem", fontWeight: 700 }}>{tabLabels[activeTab]}</h2>
            <button
              onClick={() => { setAddingNew(!addingNew); setNewValues({}); }}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors"
              style={{ fontSize: "0.8rem" }}
            >
              <Plus className="w-4 h-4" /> Agregar
            </button>
          </div>

        <div className="overflow-x-auto">
          <table className="w-full" style={{ fontSize: "0.85rem" }}>
            <thead>
              <tr className="bg-gray-50 border-b border-border">
                {current.columns.map((col) => (
                  <th key={col.key} className="text-left py-3 px-4" style={{ fontWeight: 600 }}>{col.label}</th>
                ))}
                <th className="text-right py-3 px-4" style={{ fontWeight: 600 }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {addingNew && (
                <tr className="border-b border-border bg-emerald-50/50">
                  {current.columns.map((col) => (
                    <td key={col.key} className="py-2 px-4">
                      <input
                        value={newValues[col.key] || ""}
                        onChange={(e) => setNewValues((p) => ({ ...p, [col.key]: e.target.value }))}
                        className="w-full p-1.5 border border-border rounded bg-white"
                        placeholder={col.label}
                        style={{ fontSize: "0.8rem" }}
                      />
                    </td>
                  ))}
                  <td className="py-2 px-4 text-right">
                    <div className="flex justify-end gap-1">
                      <button onClick={addNew} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded"><Save className="w-4 h-4" /></button>
                      <button onClick={() => setAddingNew(false)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><X className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              )}
              {current.rows.map((row) => (
                <tr key={row.id} className="border-b border-border/50 hover:bg-gray-50">
                  {current.columns.map((col) => (
                    <td key={col.key} className="py-3 px-4">
                      {editingId === row.id ? (
                        <input
                          value={editValues?.[col.key] || ""}
                          onChange={(e) => setEditValues((p) => p ? { ...p, [col.key]: e.target.value } : null)}
                          className="w-full p-1.5 border border-border rounded bg-white"
                          style={{ fontSize: "0.8rem" }}
                        />
                      ) : (
                        <span>{row[col.key]}</span>
                      )}
                    </td>
                  ))}
                  <td className="py-3 px-4 text-right">
                    <div className="flex justify-end gap-1">
                      {editingId === row.id ? (
                        <>
                          <button onClick={saveEdit} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded"><Save className="w-4 h-4" /></button>
                          <button onClick={() => { setEditingId(null); setEditValues(null); }} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><X className="w-4 h-4" /></button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => startEdit(row)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => deleteRow(row.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

          <div className="p-4 border-t border-border text-muted-foreground" style={{ fontSize: "0.8rem" }}>
            {current.rows.length} registro(s)
          </div>
        </div>
      )}
    </div>
  );
}
