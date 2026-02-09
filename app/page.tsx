'use client'

import { useState, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { Loader2, X, RefreshCw, Check, AlertCircle, Download, Copy, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

const AGENT_ID = '6989b692c448b106e44becfb'
const MAX_CHARS = 500

interface HistoryItem {
  id: string
  prompt: string
  enhancedPrompt: string
  imageUrl: string | null
  timestamp: Date
}

const suggestions = [
  'A serene mountain landscape at sunset with purple clouds',
  'A futuristic city with neon lights reflecting on wet streets',
  'An enchanted forest with glowing mushrooms and fireflies',
  'A cozy coffee shop interior with warm lighting and books',
]

const sampleHistory: HistoryItem[] = [
  {
    id: 'sample-1',
    prompt: 'A serene mountain landscape at sunset with purple clouds',
    enhancedPrompt: 'A breathtaking sunset over a majestic mountain landscape, the sky filled with dramatic purple and orange clouds. Warm, glowing light bathes the snow-capped peaks and rolling hills. The scene is captured in a photorealistic style with high resolution, emphasizing vibrant, saturated colors and intricate cloud textures.',
    imageUrl: null,
    timestamp: new Date(Date.now() - 3600000),
  },
  {
    id: 'sample-2',
    prompt: 'A futuristic city with neon lights reflecting on wet streets',
    enhancedPrompt: 'A sprawling cyberpunk metropolis at night, bathed in vivid neon lights of electric blue, magenta, and emerald green. Rain-slicked streets mirror the glowing signage and holographic advertisements. Towering skyscrapers pierce through low-hanging clouds. Cinematic composition with dramatic depth of field.',
    imageUrl: null,
    timestamp: new Date(Date.now() - 7200000),
  },
  {
    id: 'sample-3',
    prompt: 'An enchanted forest with glowing mushrooms and fireflies',
    enhancedPrompt: 'A mystical, enchanted forest bathed in ethereal moonlight. Bioluminescent mushrooms in shades of turquoise, violet, and gold dot the forest floor, casting a soft, magical glow. Hundreds of fireflies dance through the misty air between ancient, moss-covered trees. Fantasy art style with dreamlike atmosphere.',
    imageUrl: null,
    timestamp: new Date(Date.now() - 10800000),
  },
]

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10)
}

function formatTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1) return 'Just now'
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  return date.toLocaleDateString()
}

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  )
}

function WandIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z" />
      <path d="m14 7 3 3" />
      <path d="M5 6v4" />
      <path d="M19 14v4" />
      <path d="M10 2v2" />
      <path d="M7 8H3" />
      <path d="M21 16h-4" />
      <path d="M11 3H9" />
    </svg>
  )
}

function PaletteIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2Z" />
    </svg>
  )
}

function PanelLeftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M9 3v18" />
    </svg>
  )
}

function ImageIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </svg>
  )
}

export default function Home() {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [currentImage, setCurrentImage] = useState<string | null>(null)
  const [currentEnhancedPrompt, setCurrentEnhancedPrompt] = useState('')
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<HistoryItem | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const userIdRef = useRef(generateId())
  const sessionIdRef = useRef(generateId())

  const displayHistory = showSampleData && history.length === 0 ? sampleHistory : history

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || loading) return
    setLoading(true)
    setCurrentImage(null)
    setCurrentEnhancedPrompt('')
    setErrorMessage('')
    setSelectedHistoryItem(null)
    setActiveAgentId(AGENT_ID)

    const result = await callAIAgent(prompt, AGENT_ID, {
      user_id: userIdRef.current,
      session_id: sessionIdRef.current,
    })

    if (result.success && result?.response?.status === 'success') {
      const textResponse =
        result?.response?.message ||
        result?.response?.result?.text ||
        result?.response?.result?.response ||
        ''

      setCurrentEnhancedPrompt(textResponse)

      let imageUrl: string | null = null

      if (result?.raw_response) {
        try {
          const rawParsed = JSON.parse(result.raw_response)
          if (rawParsed?.module_outputs?.artifact_files) {
            const files = rawParsed.module_outputs.artifact_files
            if (Array.isArray(files) && files.length > 0) {
              imageUrl = files[0]?.url || files[0]?.file_url || null
            }
          }
          if (!imageUrl && rawParsed?.image_url) {
            imageUrl = rawParsed.image_url
          }
          if (!textResponse && rawParsed?.response) {
            setCurrentEnhancedPrompt(rawParsed.response)
          }
        } catch {
          // raw_response is not JSON, text was already extracted
        }
      }

      if (!imageUrl) {
        const r = result?.response?.result
        imageUrl = r?.image_url || r?.imageUrl || r?.url || r?.image || null
        if (!imageUrl && Array.isArray(r?.artifact_files) && (r?.artifact_files?.length ?? 0) > 0) {
          imageUrl = r?.artifact_files?.[0]?.url || r?.artifact_files?.[0]?.file_url || null
        }
        if (!imageUrl && r?.module_outputs?.artifact_files) {
          const files = r.module_outputs.artifact_files
          if (Array.isArray(files) && files.length > 0) {
            imageUrl = files[0]?.url || files[0]?.file_url || null
          }
        }
      }

      setCurrentImage(imageUrl)

      const historyItem: HistoryItem = {
        id: Date.now().toString(),
        prompt: prompt,
        enhancedPrompt: textResponse || '',
        imageUrl: imageUrl,
        timestamp: new Date(),
      }
      setHistory((prev) => [historyItem, ...prev])
    } else {
      const errMsg =
        result?.response?.message || result?.error || 'Failed to generate image. Please try again.'
      setErrorMessage(errMsg)
    }

    setLoading(false)
    setActiveAgentId(null)
  }, [prompt, loading])

  const handleSuggestionClick = useCallback((suggestion: string) => {
    setPrompt(suggestion)
  }, [])

  const handleHistoryClick = useCallback((item: HistoryItem) => {
    setSelectedHistoryItem(item)
    setCurrentImage(item.imageUrl)
    setCurrentEnhancedPrompt(item.enhancedPrompt)
    setErrorMessage('')
  }, [])

  const handleClearHistory = useCallback(() => {
    setHistory([])
    setSelectedHistoryItem(null)
  }, [])

  const handleCopyPrompt = useCallback(async () => {
    const textToCopy = currentEnhancedPrompt || ''
    if (!textToCopy) return
    const success = await copyToClipboard(textToCopy)
    if (success) {
      setCopiedPrompt(true)
      setTimeout(() => setCopiedPrompt(false), 2000)
    }
  }, [currentEnhancedPrompt])

  const handleDownload = useCallback(() => {
    if (!currentImage) return
    const link = document.createElement('a')
    link.href = currentImage
    link.download = 'generated-image.png'
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [currentImage])

  const handlePromptChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const value = e.target.value
      if (value.length <= MAX_CHARS) {
        setPrompt(value)
      }
    },
    []
  )

  const hasOutput = currentImage || currentEnhancedPrompt || errorMessage

  const displayedPrompt = showSampleData && !hasOutput && !loading
    ? sampleHistory[0]?.enhancedPrompt || ''
    : currentEnhancedPrompt

  const displayedImage = showSampleData && !hasOutput && !loading
    ? sampleHistory[0]?.imageUrl
    : currentImage

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-72' : 'w-0'} transition-all duration-300 ease-in-out overflow-hidden border-r border-border flex-shrink-0`} style={{ backgroundColor: 'hsl(var(--sidebar-background))' }}>
        <div className="w-72 h-full flex flex-col">
          <div className="p-4 flex items-center justify-between border-b border-border">
            <h2 className="font-semibold text-sm text-foreground">History</h2>
            <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(false)} className="h-8 w-8 p-0">
              <PanelLeftIcon className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1 px-2 py-2">
            {displayHistory.length === 0 ? (
              <div className="px-3 py-8 text-center">
                <ImageIcon className="h-8 w-8 mx-auto mb-3 text-muted-foreground opacity-40" />
                <p className="text-xs text-muted-foreground">No generations yet</p>
                <p className="text-xs text-muted-foreground mt-1">Your creations will appear here</p>
              </div>
            ) : (
              <div className="space-y-1">
                {displayHistory.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleHistoryClick(item)}
                    className={`w-full text-left rounded-lg p-3 transition-colors hover:bg-secondary/80 group ${selectedHistoryItem?.id === item.id ? 'bg-secondary' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-md overflow-hidden bg-muted flex items-center justify-center">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate text-foreground">{item.prompt}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{formatTime(item.timestamp)}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>

          {displayHistory.length > 0 && (
            <div className="p-3 border-t border-border">
              <Button variant="ghost" size="sm" onClick={handleClearHistory} className="w-full text-muted-foreground hover:text-destructive text-xs">
                <Trash2 className="h-3 w-3 mr-2" />
                Clear History
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="border-b border-border px-4 py-3 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            {!sidebarOpen && (
              <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(true)} className="h-8 w-8 p-0">
                <PanelLeftIcon className="h-4 w-4" />
              </Button>
            )}
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
                <SparklesIcon className="h-4 w-4 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-foreground">AI Image Generator</h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
            <Switch
              id="sample-toggle"
              checked={showSampleData}
              onCheckedChange={setShowSampleData}
            />
          </div>
        </header>

        {/* Main Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
            {/* Prompt Input Section */}
            <Card className="shadow-md border-border">
              <CardContent className="p-5">
                <div className="space-y-3">
                  <div className="relative">
                    <Textarea
                      placeholder="Describe your image... e.g., A serene mountain landscape at sunset with purple clouds"
                      value={prompt}
                      onChange={handlePromptChange}
                      rows={3}
                      className="resize-none pr-10 text-sm border-border focus-visible:ring-primary"
                      disabled={loading}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          handleGenerate()
                        }
                      }}
                    />
                    {prompt && (
                      <button
                        onClick={() => setPrompt('')}
                        className="absolute top-2.5 right-2.5 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className={`text-xs ${prompt.length > MAX_CHARS * 0.9 ? 'text-destructive' : 'text-muted-foreground'}`}>
                      {prompt.length}/{MAX_CHARS}
                    </span>

                    <Button
                      onClick={handleGenerate}
                      disabled={!prompt.trim() || loading}
                      className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-sm"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          <WandIcon className="h-4 w-4 mr-2" />
                          Generate Image
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Output Section */}
            {loading ? (
              <Card className="shadow-md border-border overflow-hidden">
                <CardContent className="p-0">
                  <div className="aspect-video bg-muted animate-pulse flex items-center justify-center">
                    <div className="text-center space-y-3">
                      <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                      <div>
                        <p className="text-sm font-medium text-foreground">Generating your artwork...</p>
                        <p className="text-xs text-muted-foreground mt-1">This may take a moment</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : errorMessage ? (
              <Card className="shadow-md border-destructive/30">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-destructive">Generation Failed</p>
                      <p className="text-sm text-muted-foreground mt-1">{errorMessage}</p>
                      <Button variant="outline" size="sm" className="mt-3" onClick={() => { setErrorMessage(''); handleGenerate(); }}>
                        <RefreshCw className="h-3 w-3 mr-2" />
                        Try Again
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : hasOutput || (showSampleData && displayedPrompt) ? (
              <div className="space-y-4">
                {/* Image Display */}
                {(displayedImage) && (
                  <Card className="shadow-md border-border overflow-hidden">
                    <CardContent className="p-0">
                      <div className="relative group">
                        <img
                          src={displayedImage}
                          alt="Generated artwork"
                          className="w-full rounded-t-xl object-contain max-h-[600px] bg-muted"
                        />
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Enhanced Prompt Display */}
                {displayedPrompt && (
                  <Card className="shadow-md border-border">
                    <CardHeader className="pb-2 pt-4 px-5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <SparklesIcon className="h-4 w-4 text-primary" />
                          <CardTitle className="text-sm font-semibold">Enhanced Prompt</CardTitle>
                        </div>
                        <Badge variant="secondary" className="text-xs">AI Enhanced</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="px-5 pb-4">
                      <p className="text-sm text-muted-foreground leading-relaxed">{displayedPrompt}</p>
                    </CardContent>
                  </Card>
                )}

                {/* Action Buttons */}
                {(currentImage || currentEnhancedPrompt) && (
                  <div className="flex items-center gap-2 flex-wrap">
                    {currentImage && (
                      <Button variant="outline" size="sm" onClick={handleDownload}>
                        <Download className="h-3.5 w-3.5 mr-2" />
                        Download
                      </Button>
                    )}
                    {currentEnhancedPrompt && (
                      <Button variant="outline" size="sm" onClick={handleCopyPrompt}>
                        {copiedPrompt ? (
                          <>
                            <Check className="h-3.5 w-3.5 mr-2 text-green-500" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 mr-2" />
                            Copy Prompt
                          </>
                        )}
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCurrentImage(null)
                        setCurrentEnhancedPrompt('')
                        setErrorMessage('')
                        setSelectedHistoryItem(null)
                        handleGenerate()
                      }}
                      disabled={!prompt.trim()}
                    >
                      <RefreshCw className="h-3.5 w-3.5 mr-2" />
                      Generate Again
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              /* Empty State with Suggestions */
              <Card className="shadow-md border-border">
                <CardContent className="p-8">
                  <div className="text-center space-y-5">
                    <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-100 to-violet-100 flex items-center justify-center">
                      <PaletteIcon className="h-7 w-7 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">Create AI-Generated Images</h3>
                      <p className="text-sm text-muted-foreground mt-1.5 max-w-md mx-auto">
                        Describe any scene, concept, or artwork you can imagine. The AI will enhance your prompt and generate a unique image.
                      </p>
                    </div>
                    <Separator />
                    <div className="space-y-2.5">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Try a suggestion</p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {suggestions.map((suggestion, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSuggestionClick(suggestion)}
                            className="text-left p-3 rounded-lg border border-border hover:border-primary/40 hover:bg-secondary/50 transition-all text-sm text-foreground group"
                          >
                            <span className="text-primary mr-1.5 opacity-60 group-hover:opacity-100 transition-opacity">-&gt;</span>
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Agent Info */}
            <Card className="shadow-sm border-border">
              <CardContent className="px-5 py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <div className={`h-2 w-2 rounded-full ${activeAgentId ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                      <span className="text-xs font-medium text-foreground">Image Generation Agent</span>
                    </div>
                    <Badge variant="secondary" className="text-xs font-normal">{AGENT_ID.substring(0, 8)}...</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {activeAgentId ? 'Processing...' : 'Ready'}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
