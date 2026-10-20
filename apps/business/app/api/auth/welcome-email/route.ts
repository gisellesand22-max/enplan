import { NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)
const SECRET = process.env.WELCOME_EMAIL_SECRET!

const LOGO_URL = 'https://negocios.enplan.app/email/logo.png'
const WHATSAPP_URL = 'https://wa.me/524421281914?text=' + encodeURIComponent('Hola! Tengo una pregunta sobre enplan.')

const ARENA = '#FAF8F3'
const CARBON = '#2B2B23'
const LIMA = '#CDD917'

const BTN = `display:inline-block;background:${LIMA};color:${CARBON};padding:13px 32px;border-radius:999px;text-decoration:none;font-weight:700;font-size:15px;`
const WRAP = `font-family:'Helvetica Neue',Arial,sans-serif;max-width:480px;margin:0 auto;padding:40px 24px;color:${CARBON};background-color:${ARENA};`
const P = `font-size:15px;line-height:1.6;color:${CARBON}cc;margin:0 0 20px;`

function layout(bodyHtml: string) {
  return `
    <div style="background-color:${ARENA};padding:32px 16px;">
      <div style="${WRAP}">
        <img src="${LOGO_URL}" alt="enplan." height="28" style="height:28px;width:auto;margin-bottom:28px;display:block;" />
        ${bodyHtml}
        <p style="margin:20px 0 0;font-size:13px;color:${CARBON}66;">
          <a href="https://www.instagram.com/enplan.ags/" style="color:${CARBON}99;text-decoration:none;">Instagram</a>
          &nbsp;·&nbsp;
          <a href="https://www.tiktok.com/@enplan.app" style="color:${CARBON}99;text-decoration:none;">TikTok</a>
        </p>
      </div>
    </div>
  `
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
    <p style="font-size:13px;color:${CARBON}66;margin:0 0 20px;">¿Dudas? Escríbenos por WhatsApp.</p>
    ${whatsappButton()}
    <p style="font-size:13px;color:${CARBON}66;margin:12px 0 0;">El equipo de enplan.</p>
  `)
}

function negocioEmail() {
  return layout(`
    <p style="${P}">¡Hola!</p>
    <p style="${P}">¡Tu cuenta de negocio en <strong>enplan.</strong> ya está lista!</p>
    <p style="${P}">Ahora puedes configurar tu perfil, elegir el plan que mejor se adapte a tu negocio y empezar a publicar promociones para llegar a más personas en Aguascalientes.</p>
    <p style="${P}">¿Listo para darle más visibilidad a tu negocio?</p>
    <p style="margin:0 0 16px;"><a href="https://negocios.enplan.app/login" style="${BTN}">Entrar a mi panel</a></p>
    <p style="${P}">¿Tienes alguna duda? Escríbenos a <a href="mailto:hola@enplan.app" style="color:${CARBON};">hola@enplan.app</a> o por WhatsApp. Estamos aquí para ayudarte.</p>
    ${whatsappButton()}
    <p style="${P}">¡Gracias por ser parte de enplan.!</p>
    <p style="font-size:13px;color:${CARBON}66;margin:12px 0 0;">El equipo de enplan.</p>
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
