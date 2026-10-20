import { IconBrandWhatsappFilled } from '@tabler/icons-react'

const WHATSAPP_NUMBER = '524421281914'
const WHATSAPP_MESSAGE = 'Hola! Quiero más información sobre enplan.'

export function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contáctanos por WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105"
    >
      <IconBrandWhatsappFilled size={30} />
    </a>
  )
}
