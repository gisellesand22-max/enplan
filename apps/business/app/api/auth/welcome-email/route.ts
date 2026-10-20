import { NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)
const SECRET = process.env.WELCOME_EMAIL_SECRET!

const LOGO_URL = 'https://negocios.enplan.app/email/logo-v2.png'
const WHATSAPP_URL = 'https://wa.me/524421281914?text=' + encodeURIComponent('Hola! Tengo una pregunta sobre enplan.')

const ARENA = '#FAF8F3'
const CARBON = '#2B2B23'
const LIMA = '#CDD917'

const BTN = `display:inline-block;background:${LIMA} !important;color:${CARBON} !important;padding:13px 32px;border-radius:999px;text-decoration:none;font-weight:700;font-size:15px;`
const P = `font-size:15px;line-height:1.6;color:${CARBON}cc !important;margin:0 0 20px;`

// Email dark-mode is applied by the CLIENT (Gmail/Apple Mail/Outlook), not by
// this HTML's own CSS — so the usual "prefers-color-scheme" trick doesn't
// opt out of it by itself. We have to: (1) declare color-scheme/
// supported-color-schemes so clients that respect it leave this alone, (2)
// set bgcolor HTML attributes (not just CSS) on every table/td since several
// clients' dark-mode rewriters specifically look for those, and (3) mark our
// own text/background colors !important so a client that still repaints
// can't swap them out from under us.
function layout(bodyHtml: string) {
  return `<!doctype html>
<html lang="es" style="color-scheme:light;supported-color-schemes:light;">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<meta name="x-apple-disable-message-reformatting" />
<title>enplan.</title>
<style>
  :root { color-scheme: light; supported-color-schemes: light; }
  body { margin:0; padding:0; background-color:${ARENA} !important; }
  .email-bg, .email-card { background-color:${ARENA} !important; }
  .email-text { color:${CARBON} !important; }
  @media (prefers-color-scheme: dark) {
    body, .email-bg, .email-card { background-color:${ARENA} !important; }
    .email-text { color:${CARBON} !important; }
  }
  [data-ogsc] body, [data-ogsc] .email-bg, [data-ogsc] .email-card { background-color:${ARENA} !important; }
  [data-ogsc] .email-text { color:${CARBON} !important; }
</style>
</head>
<body class="email-bg" style="margin:0;padding:0;background-color:${ARENA};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${ARENA}" class="email-bg" style="background-color:${ARENA};">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="480" cellpadding="0" cellspacing="0" border="0" bgcolor="${ARENA}" class="email-card" style="max-width:480px;width:100%;background-color:${ARENA};">
          <tr>
            <td class="email-text" style="font-family:'Helvetica Neue',Arial,sans-serif;padding:40px 24px;color:${CARBON};">
              <img src="${LOGO_URL}" alt="enplan." height="28" style="height:28px;width:auto;margin-bottom:28px;display:block;" />
              ${bodyHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

function whatsappButton() {
  return `<p style="margin:0 0 24px;"><a href="${WHATSAPP_URL}" style="${BTN}">Escríbenos por WhatsApp</a></p>`
}

function consumidorEmail() {
  return layout(`
    <p style="${P}">¡Hola!</p>
    <p style="${P}">¡Ya eres parte de <strong>enplan.</strong>!</p>
    <p style="${P}">Descubre nuevos lugares y aprovecha promociones exclusivas en restaurantes, cafés, gimnasios y muchos otros negocios de Aguascalientes. Todo en un solo lugar.</p>
    <p style="${P}">¿Listo para encontrar tu próximo favorito?</p>
    <p style="margin:0 0 16px;"><a href="https://app.enplan.app" style="${BTN}">Explorar promociones</a></p>
    <p style="${P}">¡Disfruta todo lo que hay enplan.!</p>
    <p style="font-size:13px;color:${CARBON}66 !important;margin:0 0 20px;">¿Dudas? Escríbenos por WhatsApp.</p>
    ${whatsappButton()}
    <p style="font-size:13px;color:${CARBON}66 !important;margin:12px 0 0;">El equipo de enplan.</p>
  `)
}

function negocioEmail() {
  return layout(`
    <p style="${P}">¡Hola!</p>
    <p style="${P}">¡Tu cuenta de negocio en <strong>enplan.</strong> ya está lista!</p>
    <p style="${P}">Ahora puedes configurar tu perfil, elegir el plan que mejor se adapte a tu negocio y empezar a publicar promociones para llegar a más personas en Aguascalientes.</p>
    <p style="${P}">¿Listo para darle más visibilidad a tu negocio?</p>
    <p style="margin:0 0 16px;"><a href="https://negocios.enplan.app/login" style="${BTN}">Entrar a mi panel</a></p>
    <p style="${P}">¿Tienes alguna duda? Escríbenos a <a href="mailto:hola@enplan.app" style="color:${CARBON} !important;">hola@enplan.app</a> o por WhatsApp. Estamos aquí para ayudarte.</p>
    ${whatsappButton()}
    <p style="${P}">¡Gracias por ser parte de enplan.!</p>
    <p style="font-size:13px;color:${CARBON}66 !important;margin:12px 0 0;">El equipo de enplan.</p>
  `)
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url)
  if (searchParams.get('secret') !== SECRET) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  try {
    const payload = await request.json()
    const record = payload?.record
    const email: string | undefined = record?.email
    const role: string | undefined = record?.role

    if (!email) {
      return NextResponse.json({ error: 'Falta email en el payload' }, { status: 400 })
    }

    const isNegocio = role === 'negocio'
    await resend.emails.send({
      from: 'enplan. <no-reply@enplan.app>',
      to: email,
      subject: '¡Bienvenido a enplan.!',
      html: isNegocio ? negocioEmail() : consumidorEmail(),
    })

    return NextResponse.json({ sent: true, role: role ?? 'consumidor' })
  } catch (err) {
    console.error('welcome-email error:', err)
    return NextResponse.json({ error: 'Error enviando correo' }, { status: 500 })
  }
}
