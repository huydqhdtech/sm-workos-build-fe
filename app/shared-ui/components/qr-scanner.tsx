"use client"

import React, { useState, useEffect, useRef } from 'react'
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode'
import { Camera, AlertCircle, X, Type } from 'lucide-react'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'
import { Input } from './ui/input'
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from './ui/select'

interface BarcodeScannerProps {
  onScan: (data: string) => void
  onError?: (error: string) => void
  onClose?: () => void
  className?: string
  showCloseButton?: boolean
  autoStart?: boolean
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({
  onScan,
  onError,
  onClose,
  className = "",
  showCloseButton = true,
  autoStart = true
}) => {
  const [isScanning, setIsScanning] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [availableCameras, setAvailableCameras] = useState<MediaDeviceInfo[]>([])
  const [selectedCameraId, setSelectedCameraId] = useState<string>('')
  const [showManualInput, setShowManualInput] = useState(false)
  const [manualBarcodeData, setManualBarcodeData] = useState('')
  const [isButtonDisabled, setIsButtonDisabled] = useState(false)
  
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null)
  const barcodeReaderRef = useRef<HTMLDivElement>(null)

  
  const getCameras = async () => {
    const cameras = await Html5Qrcode.getCameras()
      // Convert CameraDevice[] to MediaDeviceInfo[] for compatibility
      const mediaDevices = cameras.map((camera: any, idx: number) => ({
        deviceId: camera.id,
        label: camera.label || `Camera ${idx+1}`,
        kind: 'videoinput' as MediaDeviceKind,
        groupId: '',
        toJSON: () => ({})
      }))
      setAvailableCameras(mediaDevices)
      return cameras;
  }

  const startScanner = async () => {
    // Prevent rapid state changes
    if (isScanning || isButtonDisabled) {
      console.log('Scanner is already running or button is disabled')
      return
    }
    
    setIsButtonDisabled(true)
    
    try {
      setIsScanning(true)
      return
    } catch (error) {
      console.error('Error starting scanner:', error)
      setIsScanning(false)
      setIsButtonDisabled(false)
    }
  }

  const initializeScanner = async () => {
    try {
      // Wait for the DOM to update and the barcode-reader element to be available
      await new Promise(resolve => setTimeout(resolve, 100))
      
      // Check if the element exists and if scanning is still active
      if (!barcodeReaderRef.current || !isScanning) {
        console.log('Scanner initialization cancelled - element not ready or scanning stopped')
        setIsScanning(false)
        return
      }
      
      // Additional check for the actual DOM element
      const domElement = document.getElementById("barcode-reader")
      if (!domElement) {
        throw new Error("Barcode reader DOM element not found")
      }
      
      // Initialize Html5Qrcode
      html5QrCodeRef.current = new Html5Qrcode("barcode-reader")
      
      const cameras = await getCameras()
      
      if (cameras.length === 0) {
        throw new Error('No cameras found')
      }
      
      // Respect user selection if any; otherwise prefer back camera then first
      const preSelected = selectedCameraId ? cameras.find((c: any) => c.id === selectedCameraId) : undefined
      const backCamera = cameras.find((camera: any) => 
        camera.label.toLowerCase().includes('back') || 
        camera.label.toLowerCase().includes('environment')
      )
      const cameraToUse = preSelected || backCamera || cameras[0]
      if (!selectedCameraId) setSelectedCameraId(cameraToUse.id)
      
      /**
       * Creates a dynamic qrbox function that adapts to the viewfinder dimensions.
       * This function is called by the Html5Qrcode library with the actual video stream dimensions.
       *
       * @returns {function} A function that takes viewfinder dimensions and returns qrbox dimensions.
       */
      function getDynamicQrboxFunction() {
        return function(viewfinderWidth: number, viewfinderHeight: number) {
          // Use 50% of the viewfinder width with 1:3 aspect ratio (Width:Height)
          const widthPercentage = 0.5; // 50% of viewfinder width
          const aspectRatio = 1/3; // Width:Height ratio
          
          // Detect if camera is in portrait/vertical orientation
          const isPortrait = viewfinderHeight > viewfinderWidth;
          
          // For portrait orientation, we want to use the actual width (which is the shorter dimension)
          // For landscape orientation, use the width as provided
          const effectiveWidth = isPortrait ? viewfinderHeight : viewfinderWidth;
          const effectiveHeight = isPortrait ? viewfinderWidth : viewfinderHeight;
          
          // Calculate qrbox dimensions
          let qrboxWidth = Math.floor(effectiveWidth * widthPercentage);
          let qrboxHeight = Math.floor(qrboxWidth / aspectRatio);
          
          // Ensure qrbox doesn't exceed viewfinder height
          const maxHeightPercentage = 0.8; // 80% of viewfinder height
          const maxHeight = Math.floor(effectiveHeight * maxHeightPercentage);
          
          if (qrboxHeight > maxHeight) {
            qrboxHeight = maxHeight;
            qrboxWidth = Math.floor(qrboxHeight * aspectRatio);
          }
          
          // Enforce minimum size for usability
          const minWidth = 150;
          if (qrboxWidth < minWidth) {
            qrboxWidth = minWidth;
            qrboxHeight = Math.floor(qrboxWidth / aspectRatio);
          }
          
          return {
            width: qrboxWidth,
            height: qrboxHeight,
          };
        };
      }

      const config = {
        fps: 20, // Lower FPS can improve performance on mobile.
        // qrbox: getDynamicQrboxFunction(),
        formatsToSupport: [
          Html5QrcodeSupportedFormats.CODABAR,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.CODE_93,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.ITF,
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.QR_CODE,
        ],
      };

      
      // Start scanning with barcode formats
      await html5QrCodeRef.current.start(
        { deviceId: cameraToUse.id },
        config,
        (decodedText, decodedResult) => {
          if (isScanning) { // Only process if still scanning
            stopScanner()
            onScan(decodedText)
          }
        },
        (errorMessage) => {
          // Ignore barcode scanning errors to prevent error messages
          // while searching for barcodes
        }
      )

      setCameraError(null)
      setIsButtonDisabled(false) // Re-enable button after successful initialization
    } catch (error) {
      console.error('Error initializing scanner:', error)
      setIsScanning(false)
      setIsButtonDisabled(false) // Re-enable button on error
      
      // More specific error messages
      if (error instanceof Error) {
        if (error.message.includes('Permission') || error.message.includes('NotAllowed')) {
          setCameraError('Quyền truy cập camera bị từ chối. Vui lòng cho phép truy cập camera trong trình duyệt.')
        } else if (error.message.includes('NotFound')) {
          setCameraError('Không tìm thấy camera. Vui lòng kiểm tra thiết bị của bạn.')
        } else if (error.message.includes('NotSupported')) {
          setCameraError('Trình duyệt không hỗ trợ truy cập camera.')
        } else if (error.message.includes('Barcode reader element not found')) {
          setCameraError('Lỗi khởi tạo scanner. Vui lòng thử lại.')
        } else {
          setCameraError('Lỗi khởi động camera. Vui lòng thử lại.')
        }
      } else {
        setCameraError('Không thể khởi động camera. Vui lòng kiểm tra quyền truy cập.')
      }
      
      onError?.('Failed to start camera')
    }
  }

  const stopScanner = () => {
    setIsButtonDisabled(true)
    
    if (html5QrCodeRef.current) {
      try {
        html5QrCodeRef.current.stop().then((ignore) => {
          // QR Code scanning is stopped.
          console.log('Scanner stopped successfully')
          setIsButtonDisabled(false)
        }).catch((err) => {
          // Stop failed, handle it.
          console.error('Error stopping scanner:', err)
          setIsButtonDisabled(false)
        });
        html5QrCodeRef.current = null
      } catch (error) {
        console.error('Error stopping scanner:', error)
        setIsButtonDisabled(false)
      }
    } else {
      setIsButtonDisabled(false)
    }
    setIsScanning(false)
  }

  // Restart with selected camera when user changes selection
  const handleCameraSelect = async (deviceId: string) => {
    setSelectedCameraId(deviceId)
    if (isScanning) {
      await stopScanner()
      setTimeout(() => startScanner(), 100)
    }
  }

  // Manual input handler
  const handleManualSubmit = () => {
    if (manualBarcodeData.trim()) {
      onScan(manualBarcodeData.trim())
    }
  }

  useEffect(() => {
    getCameras()
    if (autoStart) {
      startScanner()
    }

    return () => {
      stopScanner()
    }
  }, [autoStart])

  useEffect(() => {
    if (isScanning) {
      initializeScanner()
    }
  }, [isScanning])

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="relative">
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="w-full max-w-md mx-auto aspect-[2/1] bg-black relative">
              {!isScanning ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center text-white">
                    <Camera className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm">Camera preview will appear here</p>
                  </div>
                </div>
              ) : (
                <div id="barcode-reader" ref={barcodeReaderRef} className="w-full h-full" />
              )}

              {/* Control buttons */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <div className="max-w-[220px] w-full">
                  <Select value={selectedCameraId} onValueChange={handleCameraSelect}>
                    <SelectTrigger className="w-full bg-white/80 hover:bg-white text-gray-800 h-8 text-xs">
                      <SelectValue placeholder="Select camera" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableCameras.map((cam, idx) => (
                        <SelectItem key={cam.deviceId} value={cam.deviceId}>
                          {cam.label || `Camera ${idx+1}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-2">
                  {showCloseButton && onClose && (
                    <Button
                      onClick={onClose}
                      variant="outline"
                      size="sm"
                      className="bg-white/80 hover:bg-white text-gray-800"
                      title="Close scanner"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {cameraError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <p className="text-red-700 text-sm">{cameraError}</p>
          </div>
          <div className="mt-2 space-y-1">
            <p className="text-xs text-red-600">Cách khắc phục:</p>
            <ul className="text-xs text-red-600 list-disc list-inside space-y-1">
              <li>Kiểm tra biểu tượng camera trên thanh địa chỉ trình duyệt</li>
              <li>Nhấp vào biểu tượng và chọn "Cho phép"</li>
              <li>Làm mới trang và thử lại</li>
              <li>Đảm bảo trang web sử dụng HTTPS</li>
            </ul>
          </div>
          <Button
            onClick={() => {
              setCameraError(null)
              startScanner()
            }}
            variant="outline"
            size="sm"
            className="mt-2 bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
          >
            Thử lại
          </Button>
          <Button
            onClick={() => setShowManualInput(!showManualInput)}
            variant="outline"
            size="sm"
            className="mt-2 ml-2 bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100"
          >
            <Type className="h-4 w-4 mr-1" />
            Nhập thủ công
          </Button>
        </div>
      )}

      {/* Manual input section */}
      {showManualInput && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <Type className="h-4 w-4 text-orange-600" />
            <p className="text-orange-700 text-sm font-medium">Nhập mã vạch thủ công</p>
          </div>
          <div className="space-y-2">
            <Input
              value={manualBarcodeData}
              onChange={(e) => setManualBarcodeData(e.target.value)}
              placeholder="Nhập mã vạch (ví dụ: 1234567890123)"
              className="text-sm"
            />
            <div className="flex gap-2">
              <Button
                onClick={handleManualSubmit}
                size="sm"
                className="bg-orange-600 hover:bg-orange-700"
                disabled={!manualBarcodeData.trim()}
              >
                Xác nhận
              </Button>
              <Button
                onClick={() => setShowManualInput(false)}
                variant="outline"
                size="sm"
              >
                Hủy
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2 justify-center">
        {!isScanning ? (
          <Button 
            onClick={startScanner} 
            className="bg-green-600 hover:bg-green-700"
            disabled={isButtonDisabled}
          >
            <Camera className="h-4 w-4 mr-2" />
            {isButtonDisabled ? 'Starting...' : 'Start Camera'}
          </Button>
        ) : (
          <>
            <Button 
              onClick={stopScanner} 
              variant="outline"
              disabled={isButtonDisabled}
            >
              {isButtonDisabled ? 'Loading...' : 'Stop Camera'}
            </Button>
            

          </>
        )}
        

      </div>

      {/* Camera permission info */}
      {!isScanning && !cameraError && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-blue-600" />
            <p className="text-blue-700 text-sm">Nhấn "Start Camera" để bắt đầu quét mã vạch</p>
          </div>
          <p className="text-xs text-blue-600 mt-1">
            Trình duyệt sẽ yêu cầu quyền truy cập camera
          </p>
        </div>
      )}
      
      {/* Camera indicator */}
      <div className="text-center space-y-2">
        {isScanning ? (
          <>
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <p className="text-sm text-gray-600">
                Using back camera
              </p>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center gap-2">
            <Camera className="h-3 w-3 text-gray-400" />
            <p className="text-xs text-gray-500">
              {availableCameras.length > 0 
                ? `${availableCameras.length} camera(s) detected • Back camera will be used by default`
                : 'No cameras detected'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default BarcodeScanner 