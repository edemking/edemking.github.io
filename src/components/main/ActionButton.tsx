import Link from 'next/link'
import React from 'react'

type TargetType = '_self' | '_blank' | '_parent' | '_top' | string;

/** Pill-shaped call to action. Renders a single link (no nested button). */
const ActionButton = ({
    link,
    name,
    target,
    className = '',
}: {
    link: string,
    name: string,
    target?: TargetType
    className?: string
}) => {
    return (
        <Link
            href={link}
            target={target}
            rel={target === '_blank' ? 'noopener noreferrer' : undefined}
            className={`${className} group inline-flex flex-row gap-2 items-center rounded-full`}
        >
            <span aria-hidden="true" className='transition ease-in-out duration-400 group-hover:translate-x-1 group-hover:opacity-0 overflow-hidden max-w-max'>
                <span className='block h-6 w-6 rounded-full bg-gradient-to-r from-brand to-brand-end' />
            </span>
            <span className="transition ease-in-out duration-700 bg-inverse group-hover:bg-gradient-to-r group-hover:from-brand-soft-start group-hover:to-brand-soft-end group-hover:-translate-x-1 grow rounded-full w-full">
                <span className='block py-2 px-5 uppercase transition ease-in-out duration-700 text-inverse-foreground group-hover:text-white'>{name}</span>
            </span>
        </Link>
    )
}

export default ActionButton
