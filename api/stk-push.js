export default async function handler(req,res){
 if(req.method!=="POST")return res.status(405).json({error:"Method not allowed"});
 const key=process.env.MPESA_CONSUMER_KEY;
 const secret=process.env.MPESA_CONSUMER_SECRET;
 const shortcode=process.env.MPESA_SHORTCODE;
 const passkey=process.env.MPESA_PASSKEY;
 const callback=process.env.MPESA_CALLBACK_URL;
 if(!key||!secret||!shortcode||!passkey||!callback)
  return res.status(500).json({error:"Daraja not set up in Vercel: add MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_SHORTCODE, MPESA_PASSKEY, MPESA_CALLBACK_URL"});
 let {phone,amount,account}=req.body||{};
 phone=String(phone||"").replace(/\D/g,"");
 if(phone.startsWith("0"))phone="254"+phone.slice(1);
 if(phone.startsWith("7")||phone.startsWith("1"))phone="254"+phone;
 amount=Math.round(Number(amount));
 if(!/^254[17]\d{8}$/.test(phone)||!amount||amount<1)
  return res.status(400).json({error:"Invalid phone or amount"});
 const base=process.env.MPESA_ENV==="production"
  ?"https://api.safaricom.co.ke"
  :"https://sandbox.safaricom.co.ke";
 try{
  const auth=Buffer.from(key+":"+secret).toString("base64");
  const tr=await fetch(base+"/oauth/v1/generate?grant_type=client_credentials",{headers:{Authorization:"Basic "+auth}});
  const td=await tr.json().catch(()=>({}));
  if(!tr.ok||!td.access_token)
   return res.status(500).json({error:"Daraja token failed: "+(td.errorMessage||td.error_description||tr.status)});
  const now=new Date();
  const pad=n=>String(n).padStart(2,"0");
  const ts=now.getFullYear()+pad(now.getMonth()+1)+pad(now.getDate())+pad(now.getHours())+pad(now.getMinutes())+pad(now.getSeconds());
  const password=Buffer.from(shortcode+passkey+ts).toString("base64");
  const r=await fetch(base+"/mpesa/stkpush/v1/processrequest",{
   method:"POST",
   headers:{Authorization:"Bearer "+td.access_token,"Content-Type":"application/json"},
   body:JSON.stringify({
    BusinessShortCode:shortcode,
    Password:password,
    Timestamp:ts,
    TransactionType:process.env.MPESA_TRANSACTION_TYPE||"CustomerPayBillOnline",
    Amount:amount,
    PartyA:phone,
    PartyB:process.env.MPESA_PARTY_B||shortcode,
    PhoneNumber:phone,
    CallBackURL:callback,
    AccountReference:String(account||"Biashara").slice(0,12),
    TransactionDesc:"Biashara Manager"
   })
  });
  const d=await r.json().catch(()=>({}));
  if(!r.ok||d.ResponseCode!=="0")
   return res.status(500).json({error:d.errorMessage||d.ResponseDescription||"STK Push rejected by Daraja",details:d});
  return res.status(200).json({message:"STK Push sent",checkoutRequestId:d.CheckoutRequestID});
 }catch(e){
  return res.status(500).json({error:e.message});
 }
}