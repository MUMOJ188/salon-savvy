import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { clientEmail, clientName, serviceName, oldDate, oldTime, newDate, newTime } = await req.json();

    // Use Supabase's built-in SMTP to send email via the Auth admin API
    // Since we don't have a custom SMTP, we'll use the Resend-compatible approach
    // For now, log the email details - in production, integrate with an email service
    
    const emailHtml = `
      <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #3B0A0A, #5a1a1a); padding: 24px; border-radius: 12px; margin-bottom: 20px;">
          <h1 style="color: #fff; margin: 0; font-size: 22px;">✂️ Smart Salon</h1>
        </div>
        <div style="background: #fff; border: 1px solid #eee; border-radius: 12px; padding: 24px;">
          <h2 style="color: #333; margin-top: 0;">Appointment Rescheduled</h2>
          <p style="color: #555;">Hi <strong>${clientName}</strong>,</p>
          <p style="color: #555;">Your appointment has been rescheduled. Here are the updated details:</p>
          
          <div style="background: #fef2f2; border-radius: 8px; padding: 16px; margin: 16px 0;">
            <p style="color: #991b1b; margin: 0 0 4px 0; font-size: 13px; font-weight: 600;">PREVIOUS</p>
            <p style="color: #666; margin: 0;"><strong>${serviceName}</strong> — ${oldDate} at ${oldTime}</p>
          </div>
          
          <div style="background: #f0fdf4; border-radius: 8px; padding: 16px; margin: 16px 0;">
            <p style="color: #166534; margin: 0 0 4px 0; font-size: 13px; font-weight: 600;">NEW APPOINTMENT</p>
            <p style="color: #333; margin: 0;"><strong>${serviceName}</strong> — ${newDate} at ${newTime}</p>
          </div>
          
          <p style="color: #555;">If you have any questions, please contact us.</p>
          <p style="color: #999; font-size: 12px; margin-top: 24px;">— Smart Salon Team</p>
        </div>
      </div>
    `;

    console.log(`📧 Reschedule email prepared for ${clientEmail}:`, {
      clientName, serviceName, oldDate, oldTime, newDate, newTime
    });

    // TODO: Integrate with email provider (Resend, SendGrid, etc.)
    // For now, the notification is stored in the DB and logged here

    return new Response(
      JSON.stringify({ success: true, message: 'Reschedule notification processed' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error processing reschedule email:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
