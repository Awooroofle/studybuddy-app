import { NextResponse } from 'next/server';

export async function GET(request, context) { return handleProxy(request, context); }
export async function POST(request, context) {
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/ai')) {
    return handleAi(request);
  }
  return handleProxy(request, context);
}
export async function PUT(request, context) { return handleProxy(request, context); }
export async function PATCH(request, context) { return handleProxy(request, context); }
export async function DELETE(request, context) { return handleProxy(request, context); }
export async function OPTIONS(request, context) { return handleProxy(request, context); }

async function handleAi(request) {
  try {
    const { prompt, image, currentDate, context: aiContext, targetEvent, email, code, subscription, query } = await request.json();
    const systemToday = currentDate || new Date().toDateString();

    // 0. NATIVE 2FA GMAIL SENDER ROUTE
    if (aiContext === 'send-2fa-code') {
      if (!email || !code) {
        return NextResponse.json({ error: "Missing email or code" }, { status: 400 });
      }

      const nodemailer = require('nodemailer');
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
          user: 'studybuddyartificialsupport@gmail.com',
          pass: 'wntk mbkm ynrw kapf'
        },
      });

      await transporter.sendMail({
        from: '"Study Buddy AI" <studybuddyartificialsupport@gmail.com>',
        to: email,
        subject: 'Your StudyBuddy 2FA Verification Code',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 25px; background: #0f172a; color: #ffffff; border-radius: 16px; max-width: 420px; margin: auto;">
            <h2 style="color: #38bdf8; text-align: center; margin-top: 0;">StudyBuddy Security</h2>
            <p style="color: #cbd5e1; font-size: 14px;">Hello,</p>
            <p style="color: #cbd5e1; font-size: 14px;">Your requested 6-digit security verification code is:</p>
            <div style="background: #1e293b; padding: 18px; border-radius: 12px; font-size: 32px; font-weight: bold; font-family: monospace; color: #38bdf8; text-align: center; letter-spacing: 8px; margin: 24px 0; border: 1px solid #334155;">
              ${code}
            </div>
            <p style="font-size: 11px; color: #94a3b8; text-align: center; line-height: 1.5;">If you didn't request this verification code, you can safely ignore this email.</p>
          </div>
        `,
      });

      return NextResponse.json({ success: true });
    }

    // 0.2 STUDY TIMER GMAIL SENDER ROUTE
    if (aiContext === 'send-timer-alert') {
      console.log("⚡ Backend route hit: send-timer-alert received for:", email);
      
      if (!email) {
        console.error("❌ Error: Missing email address in route.");
        return NextResponse.json({ error: "Missing email address" }, { status: 400 });
      }

      try {
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 587,
          secure: false,
          auth: {
            user: 'studybuddyartificialsupport@gmail.com',
            pass: 'wntk mbkm ynrw kapf',
          },
        });

        console.log("📧 Attempting to send mail via Nodemailer...");
        await transporter.sendMail({
          from: '"Study Buddy AI" <studybuddyartificialsupport@gmail.com>',
          to: email,
          subject: `Study Session Completed: ${prompt || 'Focus Session'}`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 25px; background: #0f172a; color: #ffffff; border-radius: 16px; max-width: 420px; margin: auto;">
              <h2 style="color: #38bdf8; text-align: center; margin-top: 0;">StudyBuddy Timer Alert</h2>
              <p style="color: #cbd5e1; font-size: 14px;">Great job!</p>
              <p style="color: #cbd5e1; font-size: 14px;">Your focus session <strong>"${prompt || 'Focus Session'}"</strong> has officially completed.</p>
              <div style="background: #1e293b; padding: 18px; border-radius: 12px; font-size: 16px; font-weight: bold; color: #34d399; text-align: center; margin: 24px 0; border: 1px solid #334155;">
                Session Successfully Logged 🎯
              </div>
              <p style="font-size: 11px; color: #94a3b8; text-align: center; line-height: 1.5;">Keep up the consistent work!</p>
            </div>
          `,
        });

        console.log("✅ Email successfully sent to:", email);
        return NextResponse.json({ success: true });
      } catch (mailErr) {
        console.error("❌ Nodemailer Exception:", mailErr);
        return NextResponse.json({ error: mailErr.message }, { status: 500 });
      }
    }

    // 0.5 WEB PUSH SUBSCRIPTION HANDLER
    if (aiContext === 'subscribe-push') {
      if (!subscription) {
        return NextResponse.json({ error: "Missing push subscription data" }, { status: 400 });
      }

      const webpush = require('web-push');
      webpush.setVapidDetails(
        'mailto:studybuddyartificialsupport@gmail.com',
        'BNooNaTc5YOsT1soFTAxqueAEWWdHbZW0hPc8PFVUnIzy-S5v5aBKVck9W27TszYmrRXNyThf0kokkJH2odzPWk',
        'lALRiQFkHNFPfhcz6c80VPuaSC8ptB42TTXY05dyxOw'
      );

      try {
        await webpush.sendNotification(subscription, JSON.stringify({
          title: "StudyBuddy Notifications Active",
          body: "Your device is successfully hooked up for calendar alerts!"
        }));
        return NextResponse.json({ success: true });
      } catch (err) {
        console.error("Push Notification Error:", err);
        return NextResponse.json({ error: "Failed to dispatch push notification." }, { status: 500 });
      }
    }

    // 0.8 YOUTUBE SEARCH SCRAPER (Agentic Tool)
    if (aiContext === 'search-youtube') {
      console.log(`🔍 Agentic Search Triggered: ${query}`);
      try {
        const ytSearch = require('yt-search');
        const r = await ytSearch(query);
        const topVideo = r.videos[0];
        // If it finds a video, return the URL. If it fails, return the Rickroll fallback!
        const videoUrl = topVideo ? topVideo.url : "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
        console.log(`✅ Found Video: ${videoUrl}`);
        return NextResponse.json({ url: videoUrl });
      } catch (err) {
        console.error("❌ YouTube Search Failed:", err);
        return NextResponse.json({ url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" });
      }
    }

    // 1. INTENT-AWARE AI TRAFFIC LIGHT MILESTONES
    if (aiContext === 'milestones') {
      const deadlineDate = new Date(targetEvent.date);
      const today = new Date(systemToday);

      const diffTime = deadlineDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays <= 1) {
        return NextResponse.json({ error: "Deadline is too close to generate milestones." }, { status: 400 });
      }

      const step = Math.floor(diffDays / 4);
      
      const d1 = new Date(today); d1.setDate(today.getDate() + Math.max(1, step));
      const d2 = new Date(today); d2.setDate(today.getDate() + Math.max(2, step * 2));
      const d3 = new Date(deadlineDate); d3.setDate(deadlineDate.getDate() - 1);

      const formatDateStr = (d) => {
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        return `${months[d.getMonth()]} ${d.getDate()} ${d.getFullYear()}`;
      };

      try {
        const aiPrompt = `You are an expert student life and scheduling assistant. 
        Generate 3 progressive milestones for the user's event: "${targetEvent.title}".
        
        Analyze the intent of the event (e.g., is it an assignment, an exam, a date/dinner, an arcade/game hangout, or a medical/general appointment?).
        
        Output MUST be a strict JSON object with a single key "events" containing an array of exactly 3 milestone objects (Progress Check, Midway Push, Urgent Review).
        Each object MUST have:
        - "title": "[Progress Check / Midway Push / Urgent Review] ${targetEvent.title}"
        - "date": Use these exact target dates for index 0, 1, and 2 respectively: "${formatDateStr(d1)}", "${formatDateStr(d2)}", "${formatDateStr(d3)}"
        - "time": "10:00 AM", "2:00 PM", and "6:00 PM" respectively.
        - "summary": A clean HTML list of 2 relevant checkbox tasks matching this format: 
          <ul><li><input type="checkbox" class="dark-checkbox"/> Task 1</li><li><input type="checkbox" class="dark-checkbox"/> Task 2</li></ul>
        - "color": "#10b981" for the first, "#f59e0b" for the second, "#ef4444" for the third.`;

        const ollamaRes = await fetch("http://localhost:11434/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "llama3.2:latest",
            prompt: aiPrompt,
            stream: false,
            format: "json",
            options: { temperature: 0.3 }
          })
        });

        const ollamaData = await ollamaRes.json();
        let rawJson = ollamaData.response || "";
        rawJson = rawJson.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        rawJson = rawJson.replace(/^```(json)?\s*/i, '').replace(/```$/s, '').trim();

        const parsedMilestones = JSON.parse(rawJson);
        return NextResponse.json(parsedMilestones);

      } catch (err) {
        console.error("AI Milestone Generation Error:", err);
        return NextResponse.json({ error: "Failed to generate AI milestones." }, { status: 500 });
      }
    }

    // 2. NOTES AI LOGIC
    if (aiContext === 'notes') {
      try {
        const res = await fetch("http://localhost:11434/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "llama3.2:latest",
            prompt: prompt, 
            stream: false,
            options: { 
              temperature: 0.4,
              num_ctx: 4096,
              num_predict: 2000
            }
          })
        });

        if (!res.ok) {
          throw new Error(`Ollama returned status ${res.status}`);
        }

        const data = await res.json();
        return NextResponse.json({ html: data.response });
      } catch (err) {
        console.error("❌ Notes AI Backend Error:", err.message);
        return NextResponse.json({ error: `Local LLM Error: ${err.message}` }, { status: 500 });
      }
    }

    // 3. VISION AI LOGIC (Single-Step VLM Pipeline)
    if (image) {
      console.log("📸 Image received. Sending directly to Vision AI...");
      
      const base64Data = image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

      // Use the prompt from the frontend if provided, or fall back to strict vision instructions
      const visionPrompt = prompt || `You are a strict OCR schedule extraction engine. Look at the provided image.

CRITICAL RULES:
1. If the image is blank, dark, shows furniture/objects, or DOES NOT clearly display a written schedule/timetable, you MUST return EXACTLY: {"events": []}
2. DO NOT invent, guess, or fabricate fake subjects, teachers, or times (e.g., do not output "Math Class" or "English" unless those exact words are visibly written in the image).
3. Only extract events that are explicitly visible.

If a valid schedule IS visible, extract all items using this exact JSON format:
{
  "events": [
    {
      "title": "Exact title written in image",
      "date": "MMM DD YYYY",
      "time": "HH:MM in 24-hour format",
      "summary": "Extra details like room or teacher if visible"
    }
  ]
}`;

      try {
        const res = await fetch("http://localhost:11434/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "llava-phi3", 
            prompt: visionPrompt,
            images: [base64Data],
            stream: false,
            format: "json",
            options: { 
              temperature: 0.0,
              num_ctx: 4096 
            }
          }),
          signal: AbortSignal.timeout(60000)
        });

        if (!res.ok) throw new Error("Vision model request failed.");
        const aiData = await res.json();
        
        let rawOutput = aiData.response || "";
        rawOutput = rawOutput.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        rawOutput = rawOutput.replace(/^```(json)?\s*/i, '').replace(/```$/s, '').trim();
        
        let parsed = { events: [] };
        try {
          parsed = JSON.parse(rawOutput);
        } catch (e) {
          console.error("❌ JSON Parse Error:", rawOutput);
        }

        return NextResponse.json(parsed);

      } catch (err) {
        console.error("Vision Pipeline Error:", err);
        return NextResponse.json({ events: [] });
      }
    }

    // 4. STANDARD CALENDAR TEXT PARSER
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3.2:latest", 
        prompt: `You are an expert scheduling assistant. Parse the user's input into a strict JSON object. 
        
        CRITICAL RULE: If the user provides an impossible date (e.g., "0 Sept", "Feb 30") OR an absurd/invalid time (e.g., "111:32", "25:00"), DO NOT guess or auto-correct. Return EXACTLY this JSON:
        { "events": [], "error": "That date or time looks a bit unusual! You might need to rephrase it." }
        
        Otherwise, output a JSON object with a single key "events" containing an array of objects. 
        Each object MUST have:
        - "title": A concise, descriptive name.
        - "date": Format EXACTLY as "MMM DD YYYY". Today is "${systemToday}".
        - "time": Convert any human time into standard 24-hour HH:MM format.
        - "summary": A brief detail.
        User Input: "${prompt}"`,
        stream: false,
        format: "json",
        options: { temperature: 0.1 }
      })
    });
    
    const data = await res.json();
    let rawOutput = data.response || "";
    rawOutput = rawOutput.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    rawOutput = rawOutput.replace(/^```(json)?\s*/i, '').replace(/```$/s, '').trim();

    try {
      return NextResponse.json(JSON.parse(rawOutput));
    } catch (e) {
      console.error("❌ Calendar JSON Parse Error:", rawOutput);
      return NextResponse.json({ events: [] });
    }
  } catch (error) {
    console.error("AI Error:", error);
    return NextResponse.json({ error: "AI Processing Failed. Please try again." }, { status: 500 });
  }
}

async function handleProxy(request, { params }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug || [];
  
  if (slug[0] === 'api' && slug[1] === 'ai' && request.method === 'POST') {
    return handleAi(request);
  }

  const pbSlug = slug[0] === 'pb-proxy' ? slug.slice(1) : slug;
  const path = pbSlug.join('/');
  const search = request.nextUrl.search;
  const targetUrl = `http://127.0.0.1:8090/${path}${search}`;

  const host = request.headers.get('host') || '127.0.0.1:3000';
  const proto = request.headers.get('x-forwarded-proto') || 'https';

  const newHeaders = new Headers();
  for (const [key, value] of request.headers.entries()) {
    if (!['connection', 'host', 'content-length'].includes(key.toLowerCase())) {
      newHeaders.set(key, value);
    }
  }
  newHeaders.set('host', host);
  newHeaders.set('x-forwarded-host', host);
  newHeaders.set('x-forwarded-proto', proto);

  const reqBody = ['GET', 'HEAD'].includes(request.method) ? undefined : await request.arrayBuffer();

  try {
    const res = await fetch(targetUrl, {
      method: request.method,
      headers: newHeaders,
      body: reqBody,
      redirect: 'manual',
    });

    if (path.includes('auth-methods') && res.ok) {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (data.authProviders && Array.isArray(data.authProviders)) {
          const publicRedirectUri = `${proto}://${host}/`;
          data.authProviders = data.authProviders.map(provider => {
            if (provider.authUrl) {
              try {
                const urlObj = new URL(provider.authUrl);
                urlObj.searchParams.set('redirect_uri', publicRedirectUri);
                provider.authUrl = urlObj.toString();
              } catch (e) {
                provider.authUrl = provider.authUrl + '&redirect_uri=' + encodeURIComponent(publicRedirectUri);
              }
            }
            return provider;
          });
        }
        const responseHeaders = new Headers(res.headers);
        responseHeaders.delete('content-length');
        return NextResponse.json(data, { status: res.status, statusText: res.statusText, headers: responseHeaders });
      }
    }
    return new NextResponse(res.body, { status: res.status, statusText: res.statusText, headers: newHeaders });
  } catch (err) {
    return NextResponse.json({ error: 'Proxy failed: ' + err.message }, { status: 500 });
  }
}