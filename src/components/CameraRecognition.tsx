import React, { useEffect, useRef, useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { AlertCircle, Loader2 } from 'lucide-react';
import { foodRecognitionService } from '../services/foodRecognitionService';
import { useToast } from './ui/use-toast';

const CameraRecognition: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [predictions, setPredictions] = useState<string[]>([]);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const { toast } = useToast();

  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Browser not supported for camera access.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
        setError(null);
      }
    } catch (err) {
      const error = err as Error;
      if (error.name === 'NotAllowedError') {
        setError('Camera access denied. Please allow it in your browser settings.');
      } else {
        setError('Failed to access camera.');
      }
      console.error(err);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      setIsCameraActive(false);
      setPredictions([]); // Clear predictions when camera stops
    }
  };

  const captureAndPredict = async () => {
    if (!videoRef.current) return;

    setIsRecognizing(true);
    setError(null);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      context?.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const imageData = canvas.toDataURL('image/jpeg');

      const labels = await foodRecognitionService.recognize(imageData);
      setPredictions(labels);

      toast({
        title: "Recognition Successful",
        description: `We found the following items: ${labels.join(', ')}`,
      });

    } catch (err) {
      const error = err as Error;
      setError(error.message);
      toast({
        title: "Recognition Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsRecognizing(false);
    }
  };

  // Cleanup camera on component unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <Card className="w-full max-w-2xl mx-auto p-4 shadow-lg">
      <CardHeader>
        <CardTitle className="text-center text-2xl">Real-Time Food Recognition</CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="relative aspect-video mb-4 bg-gray-900 rounded-lg overflow-hidden">
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          {!isCameraActive && (
            <div className="absolute inset-0 flex items-center justify-center text-white bg-black bg-opacity-50">
              Camera is off
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <Button onClick={startCamera} disabled={isCameraActive} className="flex-1">
            Start Camera
          </Button>
          <Button onClick={stopCamera} disabled={!isCameraActive} variant="destructive" className="flex-1">
            Stop Camera
          </Button>
          <Button onClick={captureAndPredict} disabled={!isCameraActive || isRecognizing} className="flex-1">
            {isRecognizing ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Recognizing...</>
            ) : (
              'Recognize Food'
            )}
          </Button>
        </div>

        {predictions.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-semibold text-lg">Detected Items:</h3>
            <ul className="list-disc list-inside bg-gray-100 p-4 rounded-md">
              {predictions.map((label, index) => (
                <li key={index} className="text-gray-800">{label}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CameraRecognition;
