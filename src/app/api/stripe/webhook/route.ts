import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  const stripe  = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_dummy', { apiVersion: '2026-04-22.dahlia' as any });
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dummy.supabase.co',
    process.env.SUPABASE_SERVICE_ROLE_KEY || 'dummy_key'
  );
  const body = await req.text();
  const sig  = req.headers.get('stripe-signature')!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId  = session.metadata?.userId;
      const plan    = session.metadata?.plan;
      if (!userId) break;

      const sub = await stripe.subscriptions.retrieve(session.subscription as string) as any;
      await supabase.from('profiles').update({
        subscription_status: 'active',
        subscription_plan: plan,
        stripe_customer_id: session.customer as string,
        stripe_subscription_id: sub.id,
        subscription_end_date: new Date((sub.current_period_end as number) * 1000).toISOString(),
      }).eq('id', userId);

      // Log charity donation share
      const { data: profile } = await supabase.from('profiles').select('charity_id, charity_percentage').eq('id', userId).single();
      if (profile?.charity_id) {
        const amount = plan === 'yearly' ? 99.99 : 9.99;
        const donation = amount * (profile.charity_percentage / 100);
        await supabase.from('donations').insert({
          user_id: userId, charity_id: profile.charity_id,
          amount: donation, type: 'subscription_share',
          stripe_payment_intent_id: session.payment_intent as string,
        });
        await supabase.from('charities').update({
          total_contributions: supabase.rpc('increment', { x: donation }),
        }).eq('id', profile.charity_id);
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as any;
      await supabase.from('profiles').update({ subscription_status: 'cancelled' })
        .eq('stripe_subscription_id', sub.id);
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as any;
      await supabase.from('profiles').update({ subscription_status: 'lapsed' })
        .eq('stripe_customer_id', invoice.customer as string);
      break;
    }

    case 'customer.subscription.updated': {
      const sub = event.data.object as any;
      await supabase.from('profiles').update({
        subscription_end_date: new Date((sub.current_period_end as number) * 1000).toISOString(),
        subscription_status: sub.status === 'active' ? 'active' : 'lapsed',
      }).eq('stripe_subscription_id', sub.id);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
