'use server';

import db from '@/lib/db';
import { revalidatePath } from 'next/cache';

export interface Booking {
  id: number;
  hall_id: string;
  group_name: string;
  check_in: string;
  check_out: string | null;
  participant_count: number | null;
  damage_report: string | null;
  created_at?: string;
}

export async function createBooking(formData: FormData) {
  const hall_id = formData.get('hall_id') as string;
  const group_name = formData.get('group_name') as string;
  const check_in = formData.get('check_in') as string;

  if (!hall_id || !group_name || !check_in) {
    throw new Error('Missing required fields');
  }

  const stmt = db.prepare(`
    INSERT INTO bookings (hall_id, group_name, check_in)
    VALUES (?, ?, ?)
  `);

  stmt.run(hall_id, group_name, check_in);
  revalidatePath('/');
  return { success: true };
}

export async function updateBookingCheckout(id: number, formData: FormData) {
  const check_out = formData.get('check_out') as string;
  const participant_count = Number(formData.get('participant_count'));
  const damage_report = formData.get('damage_report') as string;

  const stmt = db.prepare(`
    UPDATE bookings 
    SET check_out = ?, participant_count = ?, damage_report = ?
    WHERE id = ?
  `);

  stmt.run(check_out, participant_count, damage_report, id);
  revalidatePath('/');
  return { success: true };
}

export async function deleteBooking(id: number) {
  const stmt = db.prepare('DELETE FROM bookings WHERE id = ?');
  stmt.run(id);
  revalidatePath('/');
  return { success: true };
}

export async function getActiveBookings(hall_id: string): Promise<Booking[]> {
  const stmt = db.prepare(`
    SELECT * FROM bookings 
    WHERE hall_id = ? AND check_out IS NULL
    ORDER BY check_in DESC
  `);
  return stmt.all(hall_id) as Booking[];
}

export async function getAllBookings(): Promise<Booking[]> {
  const stmt = db.prepare(`
    SELECT * FROM bookings 
    ORDER BY check_in DESC
  `);
  return stmt.all() as Booking[];
}
