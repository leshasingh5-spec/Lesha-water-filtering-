import { createClient } from '@supabase/supabase-js';

// Owner's own Supabase project (kzgzyatvflheyebxiatd) — publishable browser key, safe to expose
const supabaseUrl = 'https://kzgzyatvflheyebxiatd.supabase.co';
const supabaseAnonKey = 'sb_publishable_HrRdcKMySoMUNOYom8yJUA_2Nvt2fIR';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Order {
  name: string;
  phone: string;
  quantity: number;
  bottle_type: 'normal' | 'cold';
  address: string;
  note?: string;
}

export async function saveOrder(order: Order): Promise<void> {
  const { error } = await supabase.from('orders').insert({
    name: order.name,
    phone: order.phone,
    quantity: order.quantity,
    bottle_type: order.bottle_type,
    address: order.address,
    note: order.note || null,
  });
  if (error) throw error;
}
