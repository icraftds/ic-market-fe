import { defineEventHandler, getRequestURL, sendRedirect } from 'h3'

// Payment gateway redirect (DOKU) dapat mengarahkan browser kembali ke /topup via POST;
// ubah menjadi 303 GET /topup agar halaman klien dapat memuat dan memverifikasi status pembayaran.
export default defineEventHandler((event) => {
  const url = getRequestURL(event)
  return sendRedirect(event, `/topup${url.search}`, 303)
})
