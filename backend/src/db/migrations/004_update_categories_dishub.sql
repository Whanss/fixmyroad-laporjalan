-- Migration: Update category ENUM to match Dishub tupoksi
-- Old: jalan_rusak, rambu, lampu_jalan, marka_jalan, drainase, trotoar, jembatan, lainnya
-- New: traffic_light, rambu, lampu_jalan, marka_jalan, fasilitas_pejalan_kaki, halte, lainnya

-- Step 1: Convert old category data to new values
UPDATE reports SET category = 'fasilitas_pejalan_kaki' WHERE category = 'trotoar';
UPDATE reports SET category = 'lainnya' WHERE category IN ('jalan_rusak', 'drainase', 'jembatan');

-- Step 2: Alter ENUM to new values
ALTER TABLE reports MODIFY COLUMN category ENUM(
  'traffic_light',
  'rambu',
  'lampu_jalan',
  'marka_jalan',
  'fasilitas_pejalan_kaki',
  'halte',
  'lainnya'
) NOT NULL DEFAULT 'lainnya';
