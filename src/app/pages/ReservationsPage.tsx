import { useState } from "react";
import { CalendarCheck, CreditCard, CheckCircle, PartyPopper, XCircle, ChevronRight, ArrowRight, RefreshCcw, AlertCircle } from "lucide-react";
import { reservations as initialReservations, type ReservationStatus } from "../data/mockData";
import { toast } from "sonner";
import { PayPalCheckoutModal } from "../components/PayPalCheckoutModal";

const statusConfig: Record<ReservationStatus, { color: string; bg: string; icon: React.ElementType }> = {
  Solicitado: { color: "text-amber-700", bg: "bg-amber-50 border-amber-200", icon: CalendarCheck },
  Aceptado: { color: "text-blue-700", bg: "bg-blue-50 border-blue-200", icon: CheckCircle },
  Pagado: { color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", icon: CreditCard },
  Disfrutado: { color: "text-purple-700", bg: "bg-purple-50 border-purple-200", icon: PartyPopper },
  Cancelado: { color: "text-red-700", bg: "bg-red-50 border-red-200", icon: XCircle },
};

const statusFlow: ReservationStatus[] = ["Solicitado", "Aceptado", "Pagado", "Disfrutado"];

export function ReservationsPage() {
  const [reservations, setReservations] = useState(initialReservations);
  const [filterStatus, setFilterStatus] = useState<ReservationStatus | "all">("all");
  const [paypalReservationId, setPaypalReservationId] = useState<string | null>(null);
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [refundReason, setRefundReason] = useState("");

  const paypalReservation = reservations.find((r) => r.id === paypalReservationId) ?? null;

  const filtered = filterStatus === "all" ? reservations : reservations.filter((r) => r.status === filterStatus);

  const advanceStatus = (id: string) => {
    setReservations((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const idx = statusFlow.indexOf(r.status);
        if (idx < 0 || idx >= statusFlow.length - 1) return r;
        const next = statusFlow[idx + 1];
        toast.success(`Reserva ${r.id} actualizada a: ${next}`);
        return { ...r, status: next, ...(next === "Pagado" ? { paymentMethod: "PayPal" } : {}) };
      })
    );
  };

  const cancelReservation = () => {
    if (!cancelingId) return;
    if (!refundReason.trim()) {
      toast.error("Por favor indica el motivo de cancelación");
      return;
    }

    const reservation = reservations.find(r => r.id === cancelingId);
    setReservations((prev) =>
      prev.map((r) => {
        if (r.id !== cancelingId) return r;
        return {
          ...r,
          status: "Cancelado" as ReservationStatus,
          refundRequested: r.status === "Pagado",
          refundReason: refundReason,
          refundStatus: r.status === "Pagado" ? "Pendiente" as const : undefined,
          canceledAt: new Date().toISOString().split("T")[0]
        };
      })
    );

    if (reservation?.status === "Pagado") {
      toast.success(`Reserva cancelada. Solicitud de reembolso de $${reservation.totalPrice} en proceso`);
    } else {
      toast.success("Reserva cancelada exitosamente");
    }
    setCancelingId(null);
    setRefundReason("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="mb-2" style={{ fontSize: "1.75rem", fontWeight: 700 }}>Gestión de Reservas</h1>
      <p className="text-muted-foreground mb-6">Flujo de transacciones: Solicitado → Aceptado → Pagado → Disfrutado</p>

      {/* Status flow diagram */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8 bg-white p-4 rounded-xl border border-border">
        {statusFlow.map((s, i) => {
          const cfg = statusConfig[s];
          return (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${cfg.bg}`}>
                <cfg.icon className={`w-4 h-4 ${cfg.color}`} />
                <span className={cfg.color} style={{ fontSize: "0.8rem", fontWeight: 600 }}>{s}</span>
              </div>
              {i < statusFlow.length - 1 && <ArrowRight className="w-4 h-4 text-muted-foreground" />}
            </div>
          );
        })}
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(["all", ...statusFlow, "Cancelado"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-full border transition-colors ${
              filterStatus === s ? "bg-emerald-600 text-white border-emerald-600" : "border-border hover:bg-muted"
            }`}
            style={{ fontSize: "0.8rem" }}
          >
            {s === "all" ? "Todas" : s}
          </button>
        ))}
      </div>

      {/* Reservations list */}
      <div className="space-y-4">
        {filtered.map((res) => {
          const cfg = statusConfig[res.status];
          const canAdvance = statusFlow.indexOf(res.status) >= 0 && statusFlow.indexOf(res.status) < statusFlow.length - 1;
          const canCancel = res.status !== "Cancelado" && res.status !== "Disfrutado";
          return (
            <div key={res.id} className="bg-white rounded-xl border border-border p-5 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 style={{ fontSize: "1.05rem", fontWeight: 600 }}>{res.accommodationName}</h3>
                    <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full border ${cfg.bg}`}>
                      <cfg.icon className={`w-3.5 h-3.5 ${cfg.color}`} />
                      <span className={cfg.color} style={{ fontSize: "0.75rem", fontWeight: 600 }}>{res.status}</span>
                    </span>
                    {res.refundRequested && (
                      <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full border ${
                        res.refundStatus === "Aprobado" ? "bg-emerald-50 border-emerald-300 text-emerald-700" :
                        res.refundStatus === "Rechazado" ? "bg-red-50 border-red-300 text-red-700" :
                        "bg-amber-50 border-amber-300 text-amber-700"
                      }`}>
                        <RefreshCcw className="w-3 h-3" />
                        <span style={{ fontSize: "0.7rem", fontWeight: 600 }}>
                          Reembolso {res.refundStatus}
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-muted-foreground" style={{ fontSize: "0.8rem" }}>
                    <div><span style={{ fontWeight: 600 }}>Huésped:</span> {res.guestName}</div>
                    <div><span style={{ fontWeight: 600 }}>Check-in:</span> {res.checkIn}</div>
                    <div><span style={{ fontWeight: 600 }}>Check-out:</span> {res.checkOut}</div>
                    <div><span style={{ fontWeight: 600 }}>Huéspedes:</span> {res.guests}</div>
                  </div>
                  {res.status === "Cancelado" && res.canceledAt && (
                    <div className="mt-2 text-muted-foreground" style={{ fontSize: "0.75rem" }}>
                      <span style={{ fontWeight: 600 }}>Cancelado:</span> {res.canceledAt}
                      {res.refundReason && <span> · Motivo: {res.refundReason}</span>}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-emerald-700" style={{ fontSize: "1.25rem", fontWeight: 700 }}>${res.totalPrice}</p>
                    {res.paymentMethod && (
                      <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Vía {res.paymentMethod}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    {canAdvance && (
                      <button
                        onClick={() => advanceStatus(res.id)}
                        className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors"
                        style={{ fontSize: "0.8rem" }}
                      >
                        Avanzar <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                    {canCancel && (
                      <button
                        onClick={() => setCancelingId(res.id)}
                        className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
                        style={{ fontSize: "0.8rem" }}
                      >
                        <XCircle className="w-4 h-4" /> Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </div>
              {/* Payment section for Aceptado status */}
              {res.status === "Aceptado" && (
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <p style={{ fontSize: "0.85rem", fontWeight: 600 }} className="text-amber-800 mb-2">Pasarela de Pago</p>
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => setPaypalReservationId(res.id)}
                        className="flex items-center gap-2 bg-[#ffc439] hover:bg-[#f5b820] text-[#003087] px-4 py-2 rounded-lg"
                        style={{ fontSize: "0.85rem", fontWeight: 700, fontStyle: "italic" }}
                      >
                        <span>Pagar con</span>
                        <span className="flex items-center" style={{ letterSpacing: "-0.5px" }}>
                          <span className="text-[#003087]">Pay</span>
                          <span className="text-[#009cde]">Pal</span>
                        </span>
                      </button>
                      <button
                        onClick={() => advanceStatus(res.id)}
                        className="flex items-center gap-2 bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg"
                        style={{ fontSize: "0.8rem" }}
                      >
                        <CreditCard className="w-4 h-4" /> Pagar con Tarjeta
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Cancel Reservation Modal */}
      {cancelingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h2 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Cancelar Reserva</h2>
                <p className="text-muted-foreground" style={{ fontSize: "0.85rem" }}>
                  {reservations.find(r => r.id === cancelingId)?.status === "Pagado"
                    ? "Se procesará automáticamente la solicitud de reembolso"
                    : "Esta acción no se puede deshacer"}
                </p>
              </div>
            </div>

            <div className="mb-4">
              <label style={{ fontSize: "0.85rem", fontWeight: 600 }} className="block mb-2">
                Motivo de cancelación
              </label>
              <textarea
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                rows={3}
                className="w-full p-3 border border-border rounded-lg bg-input-background"
                placeholder="Describe el motivo de la cancelación..."
                style={{ fontSize: "0.85rem" }}
              />
            </div>

            {reservations.find(r => r.id === cancelingId)?.status === "Pagado" && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p style={{ fontSize: "0.8rem" }} className="text-blue-800">
                  <span style={{ fontWeight: 600 }}>Reembolso:</span> $
                  {reservations.find(r => r.id === cancelingId)?.totalPrice}
                  <br />
                  <span className="text-blue-600">El dinero será devuelto a tu método de pago original en 5-10 días hábiles</span>
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setCancelingId(null);
                  setRefundReason("");
                }}
                className="flex-1 px-4 py-2.5 border border-border rounded-lg hover:bg-muted transition-colors"
                style={{ fontSize: "0.85rem" }}
              >
                Mantener Reserva
              </button>
              <button
                onClick={cancelReservation}
                className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg transition-colors"
                style={{ fontSize: "0.85rem", fontWeight: 600 }}
              >
                <XCircle className="w-4 h-4" />
                Cancelar Reserva
              </button>
            </div>
          </div>
        </div>
      )}

      <PayPalCheckoutModal
        open={paypalReservation !== null}
        onClose={() => setPaypalReservationId(null)}
        onSuccess={() => {
          if (paypalReservationId) advanceStatus(paypalReservationId);
          setPaypalReservationId(null);
        }}
        amount={paypalReservation?.totalPrice ?? 0}
        description={paypalReservation ? `Reserva ${paypalReservation.id} · ${paypalReservation.accommodationName}` : ""}
      />

      {filtered.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <CalendarCheck className="w-12 h-12 mx-auto mb-4 opacity-40" />
          <p>No hay reservas con ese estado</p>
        </div>
      )}
    </div>
  );
}
