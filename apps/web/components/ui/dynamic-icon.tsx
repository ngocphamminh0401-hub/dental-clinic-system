import * as LucideIcons from 'lucide-react'
import type { LucideProps } from 'lucide-react'

type IconName = keyof typeof LucideIcons

interface DynamicIconProps extends LucideProps {
  name: string
}

export function DynamicIcon({ name, ...props }: DynamicIconProps) {
  const Icon = LucideIcons[name as IconName] as React.ComponentType<LucideProps> | undefined
  if (!Icon) return null
  return <Icon {...props} />
}
