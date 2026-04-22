export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = req.body;

    // Check if this is a LemonSqueezy webhook
    if (body?.meta?.event_name === 'order_created' || body?.meta?.event_name === 'subscription_created') {
      const customerEmail = body.data?.attributes?.user_email || body.data?.attributes?.customer_email;
      const productName = body.data?.attributes?.product_name || 'Docker Run Generator';

      console.log(`[WEBHOOK] Purchase received: ${customerEmail} - ${productName}`);

      // Return success to acknowledge receipt
      return res.status(200).json({
        success: true,
        message: 'Webhook received',
        event: body.meta.event_name,
        customer: customerEmail
      });
    }

    // Test webhook
    return res.status(200).json({
      success: true,
      message: 'Webhook endpoint active',
      test: true
    });
  } catch (error) {
    console.error('[WEBHOOK ERROR]', error);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}
