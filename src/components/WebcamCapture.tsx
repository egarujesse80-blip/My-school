import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, RefreshCw } from 'lucide-react';

interface WebcamCaptureProps {
  photo?: string;
  onCapture: (dataUrl: string) => void;
  onClear: () => void;
}

export default function WebcamCapture({ photo, onCapture, onClear }: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 320, height: 320, facingMode: 'user' } 
      });
      setStream(mediaStream);
      setIsActive(true);
      setError(null);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError('Could not access camera. Please check permissions.');
      console.error('Error accessing camera:', err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stream]);

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        onCapture(dataUrl);
        stopCamera();
      }
    }
  };

  return (
    <div className="flex flex-col items-center">
      {photo ? (
        <div className="relative">
          <img src={photo} alt="Student" className="w-32 h-32 object-cover border-2 border-gray-200 rounded-lg shadow-sm" />
          <button 
            type="button"
            onClick={onClear}
            className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 shadow-sm"
            title="Clear Photo"
          >
            <X size={14} />
          </button>
        </div>
      ) : isActive ? (
        <div className="relative">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted
            className="w-32 h-32 object-cover border-2 border-blue-500 rounded-lg shadow-sm bg-black"
          />
          <canvas ref={canvasRef} className="hidden" />
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            <button 
              type="button"
              onClick={capture}
              className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 shadow-md"
              title="Take Photo"
            >
              <Camera size={16} />
            </button>
            <button 
              type="button"
              onClick={stopCamera}
              className="bg-gray-600 text-white p-2 rounded-full hover:bg-gray-700 shadow-md"
              title="Cancel"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      ) : (
        <button 
          type="button"
          onClick={startCamera}
          className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-500 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
        >
          <Camera size={24} className="mb-2" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Take Photo</span>
        </button>
      )}
      {error && <p className="text-red-500 text-xs mt-2 max-w-[128px] text-center">{error}</p>}
    </div>
  );
}
