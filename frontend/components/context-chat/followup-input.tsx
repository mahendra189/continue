// components/chat/followup-input.tsx
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowRight, Bot } from 'lucide-react'
import { cn } from '@/lib/utils'

interface OllamaModel {
  name: string
  model: string
  modified_at: string
  size: number
  digest: string
}

interface FollowupInputProps {
  onSendMessage: (message: string, model: string) => void
  disabled?: boolean
}

export function FollowupInput({ onSendMessage, disabled = false }: FollowupInputProps) {
  const [message, setMessage] = useState('')
  const [models, setModels] = useState<OllamaModel[]>([])
  const [selectedModel, setSelectedModel] = useState<string>('')
  const [loading, setLoading] = useState(true)

  // Fetch available Ollama models
  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await fetch('http://localhost:11434/api/tags')
        if (response.ok) {
          const data = await response.json()
          setModels(data.models || [])
          // Set first model as default if available
          if (data.models && data.models.length > 0) {
            setSelectedModel(data.models[0].name)
          }
        } else {
          console.warn('Ollama not available or no models found')
        }
      } catch (error) {
        console.warn('Failed to fetch Ollama models:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchModels()
  }, [])

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim(), selectedModel)
      setMessage('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const formatModelName = (modelName: string) => {
    return modelName.split(':')[0]
  }

  const formatModelSize = (size: number) => {
    const gb = (size / (1024 * 1024 * 1024)).toFixed(1)
    return `${gb} GB`
  }

  return (
    <Card className="shadow-sm rounded-2xl">
      <CardContent className="">
        {/* Model Selection Row */}
        {models.length > 0 && (
          <div className="flex items-center gap-2 mb-3 pb-3 border-b">
            <Bot className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground min-w-fit">Model:</span>
            <Select
              value={selectedModel}
              onValueChange={setSelectedModel}
              disabled={disabled || loading}
            >
              <SelectTrigger className="h-8 text-sm flex-1 max-w-xs">
                <SelectValue placeholder={loading ? "Loading models..." : "Select a model"} />
              </SelectTrigger>
              <SelectContent>
                {models.map((model) => (
                  <SelectItem key={model.name} value={model.name}>
                    <div className="flex items-center justify-between w-full">
                      <span className="font-medium">{formatModelName(model.name)}</span>
                      <span className="text-xs text-muted-foreground ml-2">
                        {formatModelSize(model.size)}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Message Input Row */}
        <div className="flex items-end gap-3">
          {/* Optional attachment button */}
          {/* <Button variant="ghost" size="icon" className="h-10 w-10 flex-shrink-0">
            <Paperclip className="h-4 w-4" />
          </Button> */}

          {/* Message input */}
          <div className="flex-1 flex items-center justify-center">
            <Textarea
              placeholder="Ask a followup question..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={disabled}
              className="min-h-[40px] max-h-32 resize-none border-0 shadow-none focus-visible:ring-0 p-2"
              rows={1}
            />
          </div>

          {/* Optional mic button */}
          {/* <Button variant="ghost" size="icon" className="h-10 w-10 flex-shrink-0">
            <Mic className="h-4 w-4" />
          </Button> */}

          {/* Send button */}
          <Button 
            onClick={handleSend}
            disabled={disabled || !message.trim() || (models.length > 0 && !selectedModel)}
            size="icon"
            className={cn(
              "h-10 w-10 flex-shrink-0 rounded-full",
              message.trim() && selectedModel ? "bg-primary hover:bg-primary/90" : ""
            )}
          >
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="mt-2 text-center">
          <p className="text-xs text-muted-foreground">
            Press <kbd className="px-1 py-0.5 text-xs bg-muted rounded">Enter</kbd> to send, 
            <kbd className="px-1 py-0.5 text-xs bg-muted rounded ml-1">Shift + Enter</kbd> for new line
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
