import React from 'react'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'navy' | 'purple' | 'indigo'
}

export default function Button({ className = '', variant = 'primary', ...props }: ButtonProps){
  const base = 'inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50'
  const styles = variant === 'primary'
    ? 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-600'
    : variant === 'navy'
      ? 'bg-blue-900 text-white hover:bg-blue-950 focus:ring-blue-900'
      : variant === 'purple'
        ? 'bg-[#4C3F88] text-white hover:bg-[#413771] focus:ring-[#4C3F88]'
        : variant === 'indigo'
          ? 'bg-[#3730A3] text-white hover:bg-[#312E81] focus:ring-[#3730A3]'
        : 'bg-white text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:ring-gray-400'
  return (
    <button className={`${base} ${styles} ${className}`} {...props} />
  )
}


