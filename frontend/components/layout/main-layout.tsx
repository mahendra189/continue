// components/layout/main-layout.tsx
import { useState } from 'react'
import { ContextSidebar } from '@/components/sidebar/context-sidebar'
import { ContextChatArea } from '@/components/context-chat/context-chat-area'
import { TopBar } from '@/components/navigation/top-bar'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Menu } from 'lucide-react'

export interface Context {
  id: string
  title: string
  content: string
  description?: string
  tags: string[]
  createdAt: Date
  updatedAt: Date
  messageCount: number
  isActive?: boolean
}

export function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeContext, setActiveContext] = useState<Context | null>(null)

  const handleContextSelect = (context: Context) => {
    setActiveContext(context)
    setSidebarOpen(false) // Close mobile sidebar
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:w-80 lg:flex-col">
        <ContextSidebar 
          activeContext={activeContext}
          onContextSelect={handleContextSelect}
        />
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetTrigger asChild className="lg:hidden">
          <Button variant="ghost" size="icon" className="fixed top-4 left-4 z-50">
            <Menu className="h-6 w-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-80 p-0">
          <ContextSidebar 
            activeContext={activeContext}
            onContextSelect={handleContextSelect}
          />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <TopBar activeContext={activeContext} />
        <ContextChatArea 
          context={activeContext}
          onContextUpdate={(updatedContext) => setActiveContext(updatedContext)}
        />
      </div>
    </div>
  )
}
