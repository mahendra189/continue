// components/context-chat/empty-context-state.tsx
import { Card, CardContent } from '@/components/ui/card'
import { Database, Plus, Search, BookOpen } from 'lucide-react'

export function EmptyContextState() {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-md mx-auto text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-6">
          <Database className="w-8 h-8 text-primary" />
        </div>
        
        <h2 className="text-2xl font-semibold mb-2">No Context Selected</h2>
        <p className="text-muted-foreground mb-8">
          Select a context from the sidebar to start chatting, or create a new one to get started.
        </p>

        <div className="grid gap-4">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Plus className="w-5 h-5 text-primary" />
                <div className="text-left">
                  <h3 className="font-medium">Create New Context</h3>
                  <p className="text-sm text-muted-foreground">
                    Add knowledge that AI can reference
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Search className="w-5 h-5 text-primary" />
                <div className="text-left">
                  <h3 className="font-medium">Search Existing Contexts</h3>
                  <p className="text-sm text-muted-foreground">
                    Find contexts by title, tags, or content
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-primary" />
                <div className="text-left">
                  <h3 className="font-medium">Browse by Tags</h3>
                  <p className="text-sm text-muted-foreground">
                    Explore contexts organized by topics
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
