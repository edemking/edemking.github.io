'use client'

import React from 'react'
import ActionButton from './ActionButton'
import Link from 'next/link'
import { motion, useInView } from 'framer-motion'
import type { Credit, Profile } from '@/content/types'

const gradientText = 'text-transparent bg-clip-text bg-gradient-to-r from-brand-soft-start to-brand-soft-end'

const FooterNav = ({
  parsedClass,
  profile,
  credits,
}: {
  parsedClass: string
  profile: Profile
  credits: Credit[]
}) => {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true })

  return (
    <footer ref={ref} className="grid grid-cols-12 my-[2em]">
      <div className="col-span-12 px-5 lg:px-25">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="flex flex-col lg:flex-row gap-10 items-center my-[2em]"
        >
          <div className={`${parsedClass} py-2 px-4 bg-card rounded-full max-w-max w-full grow`}>
            <p className='uppercase flex flex-nowrap text-center lg:text-left'>Don&apos;t Wait, Let&apos;s Create Together!</p>
          </div>
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, width: '0px' }}
            animate={isInView ? { opacity: 1, width: '100%' } : {}}
            transition={{ duration: 0.8, delay: 0.5 }}
            className='bg-foreground h-[1px] my-auto'
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.4 }}
          className={`${parsedClass} rounded-2xl bg-card py-3 lg:py-6 px-10 flex flex-col lg:flex-row justify-between`}
        >
          <div className='flex flex-col lg:flex-row gap-2 lg:gap-4 items-center'>
            <ActionButton link={`mailto:${profile.email}`} name='Shoot Me An Email' />
            <div className='flex flex-col'>
              <Link href={profile.phone.href} className='group/number'>
                <span className='text-base transition ease-in-out duration-700 group-hover/number:text-transparent group-hover/number:bg-clip-text group-hover/number:bg-gradient-to-r from-brand to-brand-end'>
                  {profile.phone.display}
                </span>
              </Link>
            </div>
          </div>
          <div aria-hidden="true" className='bg-foreground h-[1px] w-1/4 my-3 mx-auto lg:hidden' />
          <div className='items-center flex flex-col lg:flex-row gap-3 lg:gap-5'>
            {credits.map((credit) => (
              <p key={credit.label} className='text-base text-foreground'>
                {credit.label}&nbsp;
                {credit.url ? (
                  <Link href={credit.url} target='_blank' rel='noopener noreferrer'>
                    <span className={gradientText}>{credit.name}</span>
                  </Link>
                ) : (
                  <span className={gradientText}>{credit.name}</span>
                )}
              </p>
            ))}
            <Link href='/how-its-built' className='text-base text-muted-foreground underline-offset-4 hover:underline'>
              How this site is built
            </Link>
          </div>
        </motion.div>
      </div>
    </footer>
  )
}

export default FooterNav
