// app/actions/products.js
'use server'

import { createClient } from '@supabase/supabase-js';

// Initialize the Supabase Client with the secret Service Role Key to bypass RLS safely on the server
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function checkAndCreateProduct(tgId, productData) {
  // 1. Fetch the user's posting permission from the database
  const { data: user, error: userError } = await supabaseAdmin
    .from('users')
    .select('can_post')
    .eq('tg_id', tgId)
    .single();

  if (userError || !user) {
    return { success: false, error: "User account not found." };
  }

  // 2. The Feature Gate: Check if the user is allowed to post
  // Right now, this passes automatically because your database default for can_post is TRUE.
  // When you want to activate the paywall later, you change the default to FALSE.
  if (!user.can_post) {
    return { success: false, requiresSubscription: true };
  }

  // 3. If allowed, insert the product into the products table
  const { data, error: insertError } = await supabaseAdmin
    .from('products')
    .insert([
      {
        seller_id: tgId,
        name: productData.name,
        price: productData.price,
        status: productData.status,
        image_url: productData.imageUrl,
      },
    ]);

  if (insertError) {
    return { success: false, error: insertError.message };
  }

  return { success: true, data };
}