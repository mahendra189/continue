// components/navigation/top-bar.tsx
import { Badge } from '@/components/ui/badge'
import { DatabaseZap } from 'lucide-react'
import { Context } from '../layout/main-layout'

interface TopBarProps {
  activeContext: Context | null
}

export function TopBar({ activeContext }: TopBarProps) {
  return (
    <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <DatabaseZap className="h-5 w-5 text-primary" />
          <h1 className="font-semibold">Contextual Database</h1>
          {activeContext && (
            <Badge variant="outline" className="text-xs">
              {activeContext.title}
            </Badge>
          )}
        </div>
      
      </div>
    </div>
  )
}
