'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import ThemeToggle from '@/components/providers/ThemeToggle'

const links = [
  { href: '/', label: 'My Profile' },
  { href: '/about', label: 'About Me' },
  { href: '/projects', label: 'Projects' },
]

const NavbarNav = ({ parsedClass }: { parsedClass: string }) => {
  const activeLink = usePathname()

  const linkStyle = "p-2 px-3 lg:px-5 rounded-full uppercase font-bold text-sm transition ease-in-out duration-500"
  const paragraphStyle = "font-bold text-xs"

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ ease: 'easeInOut', duration: .5 }}
      className="z-50 fixed w-full"
    >
      <div className="py-8 px-2 lg:px-25">
        <div className="flex flex-row justify-between items-center gap-2">
          <Link href="/" aria-label="Devedem, home" className="rounded-full">
            <div className="bg-white rounded-full p-3 shadow-sm ring-1 ring-black/5">
              <Image
                className="h-[2em] w-[2em]"
                src="/logo_icon.webp"
                alt=""
                width={128}
                height={124}
                unoptimized
                priority
              />
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <nav aria-label="Main" className="font-sans bg-white p-1 flex flex-row items-center rounded-full gap-2 shadow-sm ring-1 ring-black/5">
              {links.map(({ href, label }) => {
                const active = activeLink === href
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`${linkStyle} ${active ? 'bg-black text-white' : 'text-black'}`}
                  >
                    <span className={`${paragraphStyle} ${parsedClass}`}>{label}</span>
                  </Link>
                )
              })}
            </nav>
            <ThemeToggle className="shadow-sm ring-1 ring-black/5" />
          </div>
        </div>
      </div>
    </motion.header>
  )
}

export default NavbarNav
