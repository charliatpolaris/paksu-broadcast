import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { query } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const res = await query(`
      SELECT 
        r.no_urut,
        r.name as nama,
        r.phone_clean as nomor_hp,
        c.name as panitia_pic,
        c.group_name as divisi_panitia,
        COALESCE(l1.status, 'Belum Terkirim') as status_wave1,
        COALESCE(l1.notes, '') as catatan_wave1,
        CASE
          WHEN l1.status = 'Konfirmasi Tidak Bisa Hadir' THEN 'Dilewati (Tidak Hadir di Wave 1)'
          WHEN l1.status = 'Tidak Terkirim' THEN 'Dilewati (Gagal di Wave 1)'
          ELSE COALESCE(l2.status, 'Belum Terkirim')
        END as status_wave2,
        COALESCE(l2.notes, '') as catatan_wave2,
        CASE
          WHEN l1.status = 'Konfirmasi Tidak Bisa Hadir' THEN 'Dilewati (Tidak Hadir di Wave 1)'
          WHEN l1.status = 'Tidak Terkirim' THEN 'Dilewati (Gagal di Wave 1)'
          WHEN l2.status = 'Konfirmasi Tidak Bisa Hadir' THEN 'Dilewati (Tidak Hadir di Wave 2)'
          WHEN l2.status = 'Tidak Terkirim' THEN 'Dilewati (Gagal di Wave 2)'
          ELSE COALESCE(l3.status, 'Belum Terkirim')
        END as status_wave3,
        COALESCE(l3.notes, '') as catatan_wave3
      FROM recipients r
      LEFT JOIN committee_members c ON c.id = r.assigned_committee_id
      LEFT JOIN broadcast_logs l1 ON l1.recipient_id = r.id AND l1.wave_id = 1
      LEFT JOIN broadcast_logs l2 ON l2.recipient_id = r.id AND l2.wave_id = 2
      LEFT JOIN broadcast_logs l3 ON l3.recipient_id = r.id AND l3.wave_id = 3
      ORDER BY r.id ASC
    `);

    const headers = [
      'No',
      'Nama Jemaat/Alumni',
      'No WhatsApp',
      'Panitia PIC',
      'Divisi Panitia',
      'Status Blast 1 (22 Nov)',
      'Catatan Blast 1',
      'Status Blast 2 (29 Nov)',
      'Catatan Blast 2',
      'Status Blast 3 (10 Des)',
      'Catatan Blast 3'
    ];

    const dataRows = res.rows.map(row => [
      row.no_urut ?? '',
      row.nama ?? '',
      row.nomor_hp ? String(row.nomor_hp) : '',
      row.panitia_pic ?? '',
      row.divisi_panitia ?? '',
      row.status_wave1 ?? '',
      row.catatan_wave1 ?? '',
      row.status_wave2 ?? '',
      row.catatan_wave2 ?? '',
      row.status_wave3 ?? '',
      row.catatan_wave3 ?? ''
    ]);

    const worksheetData = [headers, ...dataRows];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // Set readable column widths
    worksheet['!cols'] = [
      { wch: 6 },   // No
      { wch: 30 },  // Nama Jemaat/Alumni
      { wch: 16 },  // No WhatsApp
      { wch: 26 },  // Panitia PIC
      { wch: 14 },  // Divisi Panitia
      { wch: 28 },  // Status Blast 1
      { wch: 24 },  // Catatan Blast 1
      { wch: 32 },  // Status Blast 2
      { wch: 24 },  // Catatan Blast 2
      { wch: 32 },  // Status Blast 3
      { wch: 24 }   // Catatan Blast 3
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Monitoring Broadcast');

    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    return new Response(excelBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="Monitoring_WA_Blast_Natal_PAKSU_2026.xlsx"'
      }
    });
  } catch (error: any) {
    console.error('Error generating export:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
