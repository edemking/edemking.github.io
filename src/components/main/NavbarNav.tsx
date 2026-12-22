'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { Mail, Menu, X } from 'lucide-react'
import ThemeToggle from '@/components/providers/ThemeToggle'
import { useMotionOK } from '@/components/providers/MotionProvider'
import { displaySerif } from '@/lib/fonts'

const links = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Work' },
  { href: '/work', label: 'Case Studies' },
]

const contactHref = '#contact'
const menuLinks = [...links, { href: contactHref, label: 'Get in touch' }]

const iconButton =
  'grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-black shadow-sm ring-1 ring-black/5 transition ease-in-out duration-500 hover:bg-black hover:text-white sm:h-[3.5em] sm:w-[3.5em]'

const iconClass = 'h-4 w-4 sm:h-5 sm:w-5'

/** Below this, the header always shows; scrolling further down tucks it away. */
const REVEAL_ZONE = 120
/** Pixels of travel in one direction before the header reacts, so small jitters do nothing. */
const SCROLL_INTENT = 8

const EASE = [0.22, 1, 0.36, 1] as const

function isActive(href: string, pathname: string) {
  if (href === '/work') return pathname === '/work' || pathname.startsWith('/work/')
  if (href === contactHref) return false
  return pathname === href
}

/** Tucks the header away while the visitor reads downwards and brings it back on the way up. */
function useHeaderHidden(locked: boolean) {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    if (locked) {
      setHidden(false)
      return
    }
    let last = window.scrollY
    let travel = 0
    const onScroll = () => {
      const y = window.scrollY
      const delta = y - last
      last = y
      if (y < REVEAL_ZONE) {
        travel = 0
        setHidden(false)
        return
      }
      travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta
      if (travel > SCROLL_INTENT) setHidden(true)
      else if (travel < -SCROLL_INTENT) setHidden(false)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [locked])
  return hidden
}

const NavbarNav = ({ parsedClass }: { parsedClass: string }) => {
  const pathname = usePathname()
  const motionOK = useMotionOK()
  const [menuOpen, setMenuOpen] = useState(false)
  const [focusInside, setFocusInside] = useState(false)
  const menuId = useId()
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const hidden = useHeaderHidden(menuOpen || focusInside)

  useEffect(() => {
    setMounted(true)
  }, [])

  const linkStyle = "p-2 px-3 lg:px-4 rounded-full uppercase font-bold text-sm transition ease-in-out duration-500"
  const paragraphStyle = "font-bold text-xs whitespace-nowrap"

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
        return
      }
      if (event.key !== 'Tab' || !menuRef.current) return

      const focusable = [
        menuButtonRef.current,
        ...menuRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input'),
      ].filter((el): el is HTMLElement => Boolean(el))
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const onResize = () => {
      if (window.matchMedia('(min-width: 768px)').matches) setMenuOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize)
    const firstLink = menuRef.current?.querySelector<HTMLElement>('a[href]')
    firstLink?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
    }
  }, [menuOpen])

  const close = () => setMenuOpen(false)

  return (
    <>
    <header
      onFocus={() => setFocusInside(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusInside(false)
      }}
      data-hidden={hidden || undefined}
      className="site-header z-50 fixed w-full"
    >
      <div className="py-6 sm:py-8 px-2 lg:px-25">
        <div className="flex flex-row justify-between items-center gap-2">
          <Link href="/" aria-label="Devedem, home" className="group/logo shrink-0 rounded-full">
            <div className="bg-white rounded-full p-2 sm:p-3 shadow-sm ring-1 ring-black/5 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/logo:rotate-[-8deg] group-active/logo:scale-95">
              <Image
                className="h-[1.5em] w-[1.5em] sm:h-[2em] sm:w-[2em]"
                src="/logo_icon.webp"
                alt=""
                width={128}
                height={124}
                unoptimized
                priority
              />
            </div>
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
            <nav aria-label="Main" className="font-sans bg-white p-1 hidden md:flex flex-row items-center rounded-full gap-1 shadow-sm ring-1 ring-black/5">
              {links.map(({ href, label }) => {
                const active = isActive(href, pathname)
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`${linkStyle} ${active ? 'bg-black text-white' : 'text-black hover:bg-black/5'}`}
                  >
                    <span className={`${paragraphStyle} ${parsedClass}`}>{label}</span>
                  </Link>
                )
              })}
            </nav>
            <a href={contactHref} aria-label="Get in touch" title="Get in touch" className={iconButton}>
              <Mail aria-hidden="true" strokeWidth={1.75} className={iconClass} />
            </a>
            <ThemeToggle className="shadow-sm ring-1 ring-black/5" />
            <button
              ref={menuButtonRef}
              type="button"
              className={`${iconButton} md:hidden`}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <X aria-hidden="true" strokeWidth={1.75} className={iconClass} />
              ) : (
                <Menu aria-hidden="true" strokeWidth={1.75} className={iconClass} />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
      {mounted &&
        createPortal(
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                ref={menuRef}
                id={menuId}
                role="dialog"
                aria-modal="true"
                aria-label="Menu"
                // The page opens from the menu button like the brand dot growing into a lens.
                initial={motionOK ? { clipPath: 'circle(0% at calc(100% - 2rem) 2.6rem)' } : { opacity: 0 }}
                animate={motionOK ? { clipPath: 'circle(150% at calc(100% - 2rem) 2.6rem)' } : { opacity: 1 }}
                exit={motionOK ? { clipPath: 'circle(0% at calc(100% - 2rem) 2.6rem)', transition: { duration: 0.45, ease: [0.65, 0, 0.35, 1], delay: 0.1 } } : { opacity: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
                className="fixed inset-0 z-40 flex min-h-dvh flex-col overflow-y-auto bg-background px-6 pb-8 pt-28 md:hidden"
              >
                <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center">
                  <ul className="flex flex-col">
                    {menuLinks.map(({ href, label }, i) => {
                      const active = isActive(href, pathname)
                      const className = `group flex items-baseline gap-4 py-2 ${active ? 'text-brand' : 'text-foreground'}`
                      const inner = (
                        <>
                          <span className="w-7 shrink-0 font-sans text-sm tabular-nums text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
                          <span className={`${displaySerif.className} text-[clamp(2.6rem,12vw,3.6rem)] leading-[1.05] transition-transform duration-300 group-active:translate-x-2`}>
                            {label}
                            {active && <span aria-hidden="true" className="dd-dot" />}
                          </span>
                        </>
                      )
                      return (
                        <li key={href} className="overflow-hidden border-b border-foreground/10">
                          <motion.div
                            initial={{ y: '105%' }}
                            animate={{ y: '0%' }}
                            exit={{ y: '-105%', transition: { duration: 0.25, ease: [0.65, 0, 0.35, 1], delay: i * 0.03 } }}
                            transition={{ duration: 0.7, ease: EASE, delay: 0.12 + i * 0.06 }}
                          >
                            {href.startsWith('#') ? (
                              <a href={href} className={className} onClick={close}>
                                {inner}
                              </a>
                            ) : (
                              <Link href={href} aria-current={active ? 'page' : undefined} className={className} onClick={close}>
                                {inner}
                              </Link>
                            )}
                          </motion.div>
                        </li>
                      )
                    })}
                  </ul>
                </nav>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  )
}

export default NavbarNav
