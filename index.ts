// Supabase Edge Function: send-receipt
// Set these secrets in Supabase:
// WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID,
// WHATSAPP_TEMPLATE_NAME, WHATSAPP_TEMPLATE_LANGUAGE
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (req) => {
  try {
    const auth = req.headers.get("Authorization") ?? "";
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: auth } } }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return new Response(JSON.stringify({error:"Unauthorized"}), {status:401,headers:{"Content-Type":"application/json"}});

    const { income_id } = await req.json();
    const { data: r, error } = await supabase.from("income").select("*").eq("id", income_id).single();
    if (error || !r) throw new Error("Receipt not found");

    const phone = String(r.phone || "").replace(/\D/g,"");
    if (!phone) throw new Error("Donor phone number missing");

    const token = Deno.env.get("WHATSAPP_TOKEN");
    const phoneId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");
    const template = Deno.env.get("WHATSAPP_TEMPLATE_NAME");
    const language = Deno.env.get("WHATSAPP_TEMPLATE_LANGUAGE") || "mr";
    if (!token || !phoneId || !template) throw new Error("WhatsApp secrets are not configured");

    const body = {
      messaging_product:"whatsapp",
      to: phone.startsWith("91") ? phone : "91"+phone,
      type:"template",
      template:{
        name:template,
        language:{code:language},
        components:[{
          type:"body",
          parameters:[
            {type:"text",text:r.receipt_no},
            {type:"text",text:r.donor_name},
            {type:"text",text:String(r.amount)},
            {type:"text",text:r.received_on}
          ]
        }]
      }
    };

    const wa = await fetch(`https://graph.facebook.com/v23.0/${phoneId}/messages`,{
      method:"POST",
      headers:{"Authorization":`Bearer ${token}`,"Content-Type":"application/json"},
      body:JSON.stringify(body)
    });
    const out = await wa.json();
    if(!wa.ok) return new Response(JSON.stringify({error:out}),{status:wa.status,headers:{"Content-Type":"application/json"}});
    return new Response(JSON.stringify({ok:true,data:out}),{headers:{"Content-Type":"application/json"}});
  } catch(e) {
    return new Response(JSON.stringify({error:e.message}),{status:400,headers:{"Content-Type":"application/json"}});
  }
});
