// Data layanan dipakai oleh React (katalog) dan server AI (konteks chatbot)
export const services = [
  { id: 1, icon: "🚚", title: "Gratis Ongkir", desc: "Min. belanja Rp100.000", category: "Pengiriman", price: 0, popular: true },
  { id: 2, icon: "🛡️", title: "Garansi 30 Hari", desc: "Tukar jika rusak", category: "Layanan", price: 15000, popular: false },
  { id: 3, icon: "💵", title: "Bayar di Tempat (COD)", desc: "Bayar saat barang tiba", category: "Pembayaran", price: 5000, popular: true },
  { id: 4, icon: "↩️", title: "Retur Mudah", desc: "Tanpa ribet, 7 hari", category: "Layanan", price: 10000, popular: false },
  { id: 5, icon: "🎁", title: "Poin Reward", desc: "Kumpulkan poin tiap belanja", category: "Layanan", price: 0, popular: false },
];

export const categories = ["Semua", "Pengiriman", "Pembayaran", "Layanan"];