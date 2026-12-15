export interface HolidayItem {
  tanggal: string
  nama: string
  jenis: 'nasional' | 'cuti'
}

export interface AcademicYearHolidays {
  tahunAjaran: string
  tercakupSampai: string
  sumber: string
  hari: HolidayItem[]
}

export const LIBUR_NASIONAL_DATA: AcademicYearHolidays[] = [
  {
    tahunAjaran: '2026/2027',
    tercakupSampai: '2027-06-30',
    sumber: 'SKB 3 Menteri (2026 & 2027)',
    hari: [
      { tanggal: '2026-08-17', nama: 'Hari Proklamasi Kemerdekaan RI', jenis: 'nasional' },
      { tanggal: '2026-08-25', nama: 'Maulid Nabi Muhammad SAW', jenis: 'nasional' },
      { tanggal: '2026-12-24', nama: 'Cuti Bersama Hari Raya Natal', jenis: 'cuti' },
      { tanggal: '2026-12-25', nama: 'Hari Raya Natal', jenis: 'nasional' },
      { tanggal: '2027-01-01', nama: 'Tahun Baru 2027 Masehi', jenis: 'nasional' },
      { tanggal: '2027-01-05', nama: 'Isra Mikraj Nabi Muhammad SAW', jenis: 'nasional' },
      { tanggal: '2027-02-05', nama: 'Cuti Bersama Tahun Baru Imlek 2578 Kongzili', jenis: 'cuti' },
      { tanggal: '2027-02-06', nama: 'Tahun Baru Imlek 2578 Kongzili', jenis: 'nasional' },
      { tanggal: '2027-03-08', nama: 'Hari Suci Nyepi (Tahun Baru Saka 1949)', jenis: 'nasional' },
      { tanggal: '2027-03-09', nama: 'Cuti Bersama Hari Raya Idulfitri 1448 H', jenis: 'cuti' },
      { tanggal: '2027-03-10', nama: 'Hari Raya Idulfitri 1448 H', jenis: 'nasional' },
      { tanggal: '2027-03-11', nama: 'Hari Raya Idulfitri 1448 H', jenis: 'nasional' },
      { tanggal: '2027-03-12', nama: 'Cuti Bersama Hari Raya Idulfitri 1448 H', jenis: 'cuti' },
      { tanggal: '2027-03-15', nama: 'Cuti Bersama Hari Raya Idulfitri 1448 H', jenis: 'cuti' },
      { tanggal: '2027-03-25', nama: 'Cuti Bersama Wafat Yesus Kristus', jenis: 'cuti' },
      { tanggal: '2027-03-26', nama: 'Wafat Yesus Kristus', jenis: 'nasional' },
      { tanggal: '2027-03-28', nama: 'Kebangkitan Yesus Kristus (Paskah)', jenis: 'nasional' },
      { tanggal: '2027-05-01', nama: 'Hari Buruh Internasional', jenis: 'nasional' },
      { tanggal: '2027-05-06', nama: 'Kenaikan Yesus Kristus', jenis: 'nasional' },
      { tanggal: '2027-05-17', nama: 'Hari Raya Iduladha 1448 H', jenis: 'nasional' },
      { tanggal: '2027-05-18', nama: 'Cuti Bersama Hari Raya Iduladha 1448 H', jenis: 'cuti' },
      { tanggal: '2027-05-19', nama: 'Cuti Bersama Hari Raya Waisak 2571 BE', jenis: 'cuti' },
      { tanggal: '2027-05-20', nama: 'Hari Raya Waisak 2571 BE', jenis: 'nasional' },
      { tanggal: '2027-06-01', nama: 'Hari Lahir Pancasila', jenis: 'nasional' },
      { tanggal: '2027-06-06', nama: 'Tahun Baru Islam 1 Muharam 1449 H', jenis: 'nasional' },
    ],
  },
  {
    tahunAjaran: '2027/2028',
    tercakupSampai: '2027-12-31',
    sumber: 'SKB 3 Menteri 2027 + Tanggal Tetap',
    hari: [
      { tanggal: '2027-08-15', nama: 'Maulid Nabi Muhammad SAW', jenis: 'nasional' },
      { tanggal: '2027-08-17', nama: 'Hari Proklamasi Kemerdekaan RI', jenis: 'nasional' },
      { tanggal: '2027-12-24', nama: 'Cuti Bersama Hari Raya Natal', jenis: 'cuti' },
      { tanggal: '2027-12-25', nama: 'Hari Raya Natal', jenis: 'nasional' },
      { tanggal: '2027-12-26', nama: 'Isra Mikraj Nabi Muhammad SAW', jenis: 'nasional' },
      { tanggal: '2028-01-01', nama: 'Tahun Baru 2028 Masehi', jenis: 'nasional' },
      { tanggal: '2028-05-01', nama: 'Hari Buruh Internasional', jenis: 'nasional' },
      { tanggal: '2028-06-01', nama: 'Hari Lahir Pancasila', jenis: 'nasional' },
    ],
  },
]
