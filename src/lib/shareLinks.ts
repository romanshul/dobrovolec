export interface ShareLink {
  id: 'telegram' | 'viber' | 'whatsapp' | 'facebook' | 'email'
  label: string
  href: string
}

// Messenger web links can carry only text, so they share the site URL; its og:image shows as the preview
export function shareLinks({ url, title }: { url: string; title: string }): ShareLink[] {
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  const message = encodeURIComponent(`${title} ${url}`)
  return [
    { id: 'telegram', label: 'Telegram', href: `https://t.me/share/url?url=${u}&text=${t}` },
    { id: 'viber', label: 'Viber', href: `viber://forward?text=${message}` },
    { id: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${message}` },
    { id: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { id: 'email', label: 'Email', href: `mailto:?subject=${t}&body=${encodeURIComponent(`${title}\n${url}`)}` },
  ]
}
