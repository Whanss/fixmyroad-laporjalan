<script setup lang="ts">
import Accordion from 'primevue/accordion'
import AccordionContent from 'primevue/accordioncontent'
import AccordionHeader from 'primevue/accordionheader'
import AccordionPanel from 'primevue/accordionpanel'
import { Phone, Mail, MapPin, Clock } from 'lucide-vue-next'
</script>

<template>
  <div class="min-h-screen bg-slate-50 pt-8 pb-32">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-10 border-b border-slate-200 pb-6">
        <h1 class="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Kontak & FAQ</h1>
        <p class="text-slate-600 text-base leading-relaxed">Pusat bantuan dan informasi kontak Dinas Perhubungan Kabupaten Lombok Tengah.</p>
      </div>
      
      <!-- Kontak Info (Solid Design) -->
      <div class="bg-primary-600 rounded-xl shadow-sm border border-primary-700 p-8 mb-10 text-white flex flex-col md:flex-row gap-8 justify-between">
        <div>
          <h2 class="text-xl font-bold mb-4">Informasi Kontak</h2>
          <ul class="space-y-4">
            <li class="flex items-start gap-3">
              <Phone :size="20" class="text-primary-200" />
              <div>
                <p class="font-medium">Telepon</p>
                <p class="text-primary-100">(0370) 123456</p>
              </div>
            </li>
            <li class="flex items-start gap-3">
              <Mail :size="20" class="text-primary-200" />
              <div>
                <p class="font-medium">Email</p>
                <p class="text-primary-100">layanan@laporjalan.id</p>
              </div>
            </li>
          </ul>
        </div>
        <div>
          <h2 class="text-xl font-bold mb-4 opacity-0 hidden md:block">Lokasi</h2>
          <ul class="space-y-4">
            <li class="flex items-start gap-3">
              <MapPin :size="20" class="text-primary-200" />
              <div>
                <p class="font-medium">Alamat Kantor</p>
                <p class="text-primary-100 max-w-xs">Dinas Perhubungan, Lombok Tengah, Nusa Tenggara Barat</p>
              </div>
            </li>
            <li class="flex items-start gap-3">
              <Clock :size="20" class="text-primary-200" />
              <div>
                <p class="font-medium">Jam Pelayanan</p>
                <p class="text-primary-100">Senin–Jumat, 08:00–16:00 WITA</p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <!-- FAQ Section -->
      <h2 class="text-2xl font-bold text-slate-900 mb-6">Pertanyaan yang Sering Diajukan</h2>
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-2 overflow-hidden">
        <Accordion value="0">
          <AccordionPanel value="0">
            <AccordionHeader class="group flex justify-between items-center w-full p-6 bg-transparent hover:bg-slate-50 transition-colors rounded-lg font-bold text-lg text-slate-800 border-none">
              Apakah pelaporan di platform ini memungut biaya?
            </AccordionHeader>
            <AccordionContent class="px-6 pb-6 pt-2 text-slate-600 leading-relaxed bg-transparent">
              <p>Sama sekali tidak. Registrasi akun, proses pengajuan laporan, hingga pemantauan status penanganan bebas biaya. Platform ini merupakan fasilitas keterbukaan informasi publik resmi yang dikelola Dinas Perhubungan.</p>
            </AccordionContent>
          </AccordionPanel>
          <AccordionPanel value="1">
            <AccordionHeader class="group flex justify-between items-center w-full p-6 bg-transparent hover:bg-slate-50 transition-colors rounded-lg font-bold text-lg text-slate-800 border-t border-slate-100">
              Infrastruktur seperti apa saja yang berada dalam cakupan laporan?
            </AccordionHeader>
            <AccordionContent class="px-6 pb-6 pt-2 text-slate-600 leading-relaxed bg-transparent">
              <p>Anda dapat mengadukan seluruh **fasilitas perlengkapan jalan lalu lintas**, yang mencakup: rambu lalu lintas rusak/hilang, lampu penerangan jalan umum (PJU) mati, marka pudar, traffic light error, dan fasilitas pengaman jalan (cermin tikungan/pita penggaduh).</p>
              <div class="mt-4 p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-md text-sm font-medium">
                Catatan: Untuk keluhan terkait aspal rusak/jalan berlubang atau drainase, silakan laporkan ke Dinas Pekerjaan Umum dan Penataan Ruang (PUPR).
              </div>
            </AccordionContent>
          </AccordionPanel>
          <AccordionPanel value="2">
            <AccordionHeader class="group flex justify-between items-center w-full p-6 bg-transparent hover:bg-slate-50 transition-colors rounded-lg font-bold text-lg text-slate-800 border-t border-slate-100">
              Bagaimana mekanisme pemberitahuan jika laporan saya ditindaklanjuti?
            </AccordionHeader>
            <AccordionContent class="px-6 pb-6 pt-2 text-slate-600 leading-relaxed bg-transparent">
              <p>Sistem akan memperbarui timeline riwayat laporan Anda. Anda cukup memasukkan nomor tiket di halaman depan, atau masuk ke Ruang Kerja (Dashboard) Anda. Bukti foto sesudah penanganan ("After") akan ditampilkan oleh petugas pada tiket yang telah berstatus selesai.</p>
            </AccordionContent>
          </AccordionPanel>
        </Accordion>
      </div>
    </div>
  </div>
</template>
