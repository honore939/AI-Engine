import React, { useState, useRef } from 'react';
import { Camera, Upload, X, RotateCcw } from 'lucide-react';
import Button from '../ui/Button';

interface CameraCaptureProps {
  onImageCapture: (file: File) => void;
  onClose: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onImageCapture, onClose }) => {
  const [isCamera, setIsCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Gufungura kamera
  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      });
      
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsCamera(true);
    } catch (error) {
      console.error('Ikosa mu gufungura kamera:', error);
      alert('Ntibishoboka gufungura kamera. Emeza ko wemeye gukoresha kamera.');
    }
  };

  // Gufunga kamera
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCamera(false);
  };

  // Gufata ifoto
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      if (context) {
        context.drawImage(video, 0, 0);
        const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedImage(imageDataUrl);
        stopCamera();
      }
    }
  };

  // Guhitamo ifoto ku bwato
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Ifoto ni nini cyane. Hitamo ifoto ntoya kuruta 5MB.');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Kwemeza ifoto
  const confirmImage = () => {
    if (capturedImage && canvasRef.current) {
      canvasRef.current.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], 'ifoto-yanjye.jpg', { type: 'image/jpeg' });
          onImageCapture(file);
          onClose();
        }
      }, 'image/jpeg', 0.8);
    }
  };

  // Kongera gufata ifoto
  const retakePhoto = () => {
    setCapturedImage(null);
    startCamera();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Shyiramo ifoto yawe
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!isCamera && !capturedImage && (
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Hitamo uburyo bwo kongeraho ifoto yawe
              </p>
              
              <div className="space-y-3">
                <Button
                  onClick={startCamera}
                  className="w-full gap-2"
                  variant="primary"
                >
                  <Camera className="h-5 w-5" />
                  Fata ifoto na kamera
                </Button>
                
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full gap-2"
                  variant="secondary"
                >
                  <Upload className="h-5 w-5" />
                  Hitamo ifoto ku bwato
                </Button>
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          </div>
        )}

        {isCamera && !capturedImage && (
          <div className="space-y-4">
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full rounded-lg"
              />
              <canvas ref={canvasRef} className="hidden" />
            </div>
            
            <div className="flex gap-3">
              <Button
                onClick={stopCamera}
                variant="ghost"
                className="flex-1"
              >
                Hagarika
              </Button>
              <Button
                onClick={capturePhoto}
                variant="primary"
                className="flex-1 gap-2"
              >
                <Camera className="h-4 w-4" />
                Fata ifoto
              </Button>
            </div>
          </div>
        )}

        {capturedImage && (
          <div className="space-y-4">
            <div className="text-center">
              <img
                src={capturedImage}
                alt="Ifoto yafashwe"
                className="w-full rounded-lg"
              />
            </div>
            
            <div className="flex gap-3">
              <Button
                onClick={retakePhoto}
                variant="ghost"
                className="flex-1 gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Ongera ufate
              </Button>
              <Button
                onClick={confirmImage}
                variant="primary"
                className="flex-1"
              >
                Emeza ifoto
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CameraCapture;