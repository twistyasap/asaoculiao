/* =========================================================
   CONFIGURACIÓN DEL ASADO — edita aquí los datos sin tocar el resto
   ========================================================= */
window.ASADO_CONFIG = {

  /* Lista compartida de confirmados.
     Vacío = cada persona solo ve lo que confirmó en su propio celular.
     Para que TODOS vean la misma lista, pega aquí la URL de tu Google Apps Script
     (instrucciones en backend/LEEME.md). */
  rsvpEndpoint: "",

  /* Cuántos cuadros vacíos se muestran para confirmar */
  rsvpSlots: 12,

  /* ---------- Salida y vuelta ---------- */
  ida: {
    fecha: "Sábado 28 de noviembre",
    juntada: "09:30",
    salida: "10:00",
    llegada: "~11:30",
    puntoReunion: "Duoc UC · Antonio Varas 666, Providencia",
    mapsReunion: "https://www.google.com/maps/search/?api=1&query=Duoc+UC+Antonio+Varas+666+Providencia"
  },
  vuelta: {
    salida: "21:00",
    llegada: "~22:15",
    puntoDejada: "Duoc UC · Antonio Varas 666 (por confirmar)",
    mapsDejada: "https://www.google.com/maps/search/?api=1&query=Duoc+UC+Antonio+Varas+666+Providencia",
    nota: "Los choferes vuelven sobrios. Si alguien se baja antes, que avise en el camino."
  },

  /* ---------- Minimapa del lugar ----------
     Si tienes el punto exacto, pon las coordenadas (ej: "-33.5512,-70.9876").
     Si no, se busca por nombre. */
  lugar: {
    nombre: "Campito Querido",
    direccion: "Camino Viejo a Melipilla",
    coordenadas: "",
    busqueda: "Camino Viejo a Melipilla, Chile"
  },

  /* ---------- Presupuesto (valores iniciales, se editan en la página) ---------- */
  bencina: { kmIda: 55, rendimiento: 14, precioLitro: 1300, autos: 2 },
  comida: [
    { label: "🥩 Carne (lomo / punta ganso)", qty: 4, unit: 15000 },
    { label: "🌭 Choripanes", qty: 40, unit: 500 },
    { label: "🍞 Marraquetas", qty: 30, unit: 250 },
    { label: "🥗 Pebre + choclos", qty: 1, unit: 10000 },
    { label: "⚫ Carbón (sacos)", qty: 2, unit: 6000 },
    { label: "🍽️ Platos, vasos, servilletas", qty: 1, unit: 5000 }
  ],
  bebestibles: [
    { label: "🍺 Cervezas (cajas)", qty: 2, unit: 18000 },
    { label: "🥤 Bebidas 3 L", qty: 6, unit: 2200 },
    { label: "💧 Agua 6 L", qty: 3, unit: 1500 },
    { label: "🧊 Hielo (bolsas)", qty: 4, unit: 1500 }
  ],

  /* ---------- Aclaraciones ---------- */
  aclaraciones: [
    { icon: "🌿", title: "Lleva tu vicio propio", desc: "Cada uno con lo suyo. Nadie anda pidiendo." },
    { icon: "🩱", title: "Traje de baño", desc: "Por si hay piscina, manguera o tranque." },
    { icon: "🧴", title: "Bloqueador", desc: "El sol del campo pega fuerte. No vuelvas como camarón." },
    { icon: "🔌", title: "Cargador del celu", desc: "Para las fotos, el Waze y la música de vuelta." }
  ]
};
