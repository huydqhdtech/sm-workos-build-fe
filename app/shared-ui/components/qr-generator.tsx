"use client"

import React, { useState, useEffect, useRef } from 'react'
import JsBarcode from 'jsbarcode'
import { Download, Copy, Check, Barcode } from 'lucide-react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

interface BarcodeGeneratorProps {
  defaultValue?: string
  className?: string
  showDownload?: boolean
  showCopy?: boolean
}

export const BarcodeGenerator: React.FC<BarcodeGeneratorProps> = ({
  defaultValue = "",
  className = "",
  showDownload = true,
  showCopy = true
}) => {
  const [barcodeData, setBarcodeData] = useState(defaultValue)
  const [barcodeFormat, setBarcodeFormat] = useState('CODE128')
  const [copied, setCopied] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const barcodeFormats = [
    { value: 'CODE128', label: 'Code 128' },
    { value: 'CODE39', label: 'Code 39' },
    { value: 'EAN13', label: 'EAN-13' },
    { value: 'EAN8', label: 'EAN-8' },
    { value: 'UPC', label: 'UPC-A' },
    { value: 'UPCE', label: 'UPC-E' },
    { value: 'CODABAR', label: 'Codabar' },
    { value: 'ITF14', label: 'ITF-14' },
    { value: 'ITF', label: 'ITF' }
  ]

  const generateBarcode = () => {
    if (!barcodeData.trim() || !canvasRef.current) return

    try {
      JsBarcode(canvasRef.current, barcodeData, {
        format: barcodeFormat,
        width: 2,
        height: 100,
        displayValue: true,
        fontSize: 20,
        margin: 10,
        background: '#ffffff',
        lineColor: '#000000'
      })
    } catch (error) {
      console.error('Error generating barcode:', error)
    }
  }

  useEffect(() => {
    if (barcodeData.trim()) {
      generateBarcode()
    }
  }, [barcodeData, barcodeFormat])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(barcodeData)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const handleDownload = () => {
    if (!canvasRef.current) return
    
    const canvas = canvasRef.current
    const link = document.createElement('a')
    link.download = `barcode-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Barcode className="h-5 w-5" />
            Barcode Generator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div>
              <Label htmlFor="barcode-data">Barcode Data</Label>
              <Input
                id="barcode-data"
                value={barcodeData}
                onChange={(e) => setBarcodeData(e.target.value)}
                placeholder="Enter text or numbers to generate barcode"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="barcode-format">Barcode Format</Label>
              <Select value={barcodeFormat} onValueChange={setBarcodeFormat}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select barcode format" />
                </SelectTrigger>
                <SelectContent>
                  {barcodeFormats.map((format) => (
                    <SelectItem key={format.value} value={format.value}>
                      {format.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {barcodeData && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <canvas
                  ref={canvasRef}
                  className="border rounded-lg p-4 bg-white max-w-full"
                />
              </div>

              <div className="flex gap-2 justify-center">
                {showCopy && (
                  <Button
                    onClick={handleCopy}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copy Data
                      </>
                    )}
                  </Button>
                )}

                {showDownload && (
                  <Button
                    onClick={handleDownload}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download PNG
                  </Button>
                )}
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-500 break-all">
                  {barcodeData}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Format: {barcodeFormats.find(f => f.value === barcodeFormat)?.label}
                </p>
              </div>
            </div>
          )}

          {/* Format information */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <Barcode className="h-4 w-4 text-blue-600" />
              <p className="text-blue-700 text-sm font-medium">Barcode Format Guide</p>
            </div>
            <div className="text-xs text-blue-600 space-y-1">
              <p><strong>Code 128:</strong> Alphanumeric, most common</p>
              <p><strong>Code 39:</strong> Alphanumeric, industrial use</p>
              <p><strong>EAN-13:</strong> 13 digits, retail products</p>
              <p><strong>EAN-8:</strong> 8 digits, small products</p>
              <p><strong>UPC-A:</strong> 12 digits, US retail</p>
              <p><strong>UPC-E:</strong> 8 digits, compressed UPC</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default BarcodeGenerator 