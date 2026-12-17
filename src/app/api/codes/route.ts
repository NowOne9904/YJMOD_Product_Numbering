import { NextResponse } from 'next/server';
import { supabase } from '@/utils/supabase';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
    const params = new URL(req.url).searchParams;
    const sortBy = params.get('sortBy') || 'date';
    const ascending = params.get('sortOrder') === 'asc';

    let query = supabase.from('product_codes').select('*');
    if (sortBy === 'num') query = query.order('category', { ascending: true }).order('sequence_number', { ascending });
    else if (sortBy === 'category') query = query.order('category', { ascending });
    else query = query.order('created_at', { ascending });

    const { data, error } = await query;
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, data: data || [] });
}
