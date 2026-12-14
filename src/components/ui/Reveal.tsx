import { createElement, type HTMLAttributes, type ReactNode } from 'react'
import { useInView } from '../../hooks/useInView'

type Tag = 'div' | 'p' | 'ol' | 'ul' | 'figure' | 'h2' | 'tbody' | 'blockquote'

interface RevealProps extends HTMLAttributes<HTMLElement> {
  as?: Tag
  // Children animate one after another instead of the element as a whole
  group?: boolean
  children?: ReactNode
}

export default function Reveal({ as = 'div', group, className, children, ...rest }: RevealProps) {
  const { ref, inView } = useInView<HTMLElement>()
  const cls = ['rv', group && 'rv-group', inView && 'in', className].filter(Boolean).join(' ')
  return createElement(as, { ...rest, ref, className: cls }, children)
}
