// components/chat/followup-message.tsx
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Copy, Database, User, Bot, Check } from 'lucide-react'
import { useState } from 'react'

interface Message {
  id: string
  content: string
  role: 'user' | 'assistant' | 'context'
  timestamp: Date
}

interface FollowupMessageProps {
  message: Message
  isLoading?: boolean
}

export function FollowupMessage({ message, isLoading = false }: FollowupMessageProps) {
  const [copied, setCopied] = useState(false)
  
  const isUser = message.role === 'user'
  const isContext = message.role === 'context'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const getAvatarContent = () => {
    if (isUser) return <User className="h-4 w-4" />
    if (isContext) return <Database className="h-4 w-4" />
    return <Bot className="h-4 w-4" />
  }

  const getRoleName = () => {
    if (isUser) return 'You'
    if (isContext) return 'Context' 
    return 'Ollama'
  }

  // Context messages - full width with left border
  if (isContext) {
    return (
      <div className="w-full p-4 bg-primary/5 border-l-4 border-l-primary">
        <div className="flex gap-3 max-w-4xl mx-auto">
          <Avatar className="h-8 w-8 mt-1 flex-shrink-0">
            <AvatarFallback className="bg-purple-100 text-purple-700">
              {getAvatarContent()}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 space-y-2">
            <Badge variant="secondary" className="text-xs">
              {getRoleName()}
            </Badge>

            <div className="bg-[#006dd1] border-l-2 border-purple-200 p-3 rounded-r min-h-[24px]">
              <p className="whitespace-pre-wrap text-sm leading-relaxed m-0">
                {message.content}
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // User messages - right-aligned with div block
  if (isUser) {
    return (
      <div className="w-full p-4">
        <div className="flex justify-end max-w-4xl mx-auto">
          <div className="flex gap-3 max-w-[70%]">
            <div className="flex-1 space-y-2">
              <div className="flex justify-end">
                <Badge variant="default" className="text-xs">
                  {getRoleName()}
                </Badge>
              </div>

              <div className="bg-primary text-primary-foreground p-3 rounded-lg min-h-[24px]">
                <p className="whitespace-pre-wrap text-sm leading-relaxed m-0 text-primary-foreground">
                  {message.content}
                </p>
              </div>
            </div>

            <Avatar className="h-8 w-8 mt-6 flex-shrink-0">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {getAvatarContent()}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>
    )
  }

  // LLM messages - left-aligned without card/block styling
  return (
    <div className="w-full p-4">
      <div className="flex justify-start max-w-4xl mx-auto">
        <div className="flex gap-3 max-w-[70%]">
          <Avatar className="h-8 w-8 mt-1 flex-shrink-0">
            <AvatarFallback className="bg-secondary">
              {getAvatarContent()}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 space-y-2">
            <Badge variant="outline" className="text-xs">
              {getRoleName()}
            </Badge>

            {/* No card wrapper - just content */}
            <div className="min-h-[24px] py-1">
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce" />
                  <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.1s]" />
                  <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.2s]" />
                </div>
              ) : (
                <p className="whitespace-pre-wrap text-sm leading-relaxed m-0 text-foreground">
                  {message.content}
                </p>
              )}
            </div>

            {/* Action Buttons - Only for LLM messages */}
            {!isLoading && (
              <>
                <Separator className="my-2" />
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopy}
                    className="h-7 text-xs px-2"
                  >
                    {copied ? (
                      <Check className="h-3 w-3 mr-1" />
                    ) : (
                      <Copy className="h-3 w-3 mr-1" />
                    )}
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
