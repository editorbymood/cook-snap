import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CameraRecognition from './CameraRecognition';

// Mock TensorFlow.js and MobileNet
jest.mock('@tensorflow/tfjs', () => ({
  ready: jest.fn(),
}));
jest.mock('@tensorflow-models/mobilenet', () => ({
  load: jest.fn().mockResolvedValue({
    classify: jest.fn().mockResolvedValue([
      { className: 'hotdog', probability: 0.8 },
      { className: 'pizza', probability: 0.1 },
    ]),
  }),
}));

// Mock navigator.mediaDevices.getUserMedia
Object.defineProperty(navigator, 'mediaDevices', {
  value: {
    getUserMedia: jest.fn().mockResolvedValue({}),
  },
  writable: true
});

describe('CameraRecognition', () => {
  it('renders the component and allows starting the camera', async () => {
    render(<CameraRecognition />);

    // Check for initial title
    expect(screen.getByText('Food Recognition & Recipe Finder')).toBeInTheDocument();

    // Check that camera is initially off
    expect(screen.getByText('Camera is off')).toBeInTheDocument();

    // Click the start camera button
    const startButton = screen.getByText('Start Camera');
    fireEvent.click(startButton);

    // Wait for the camera to be active
    await waitFor(() => {
      expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalledWith({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        } 
      });
    });
  });

  it('handles camera access denial', async () => {
    // Mock getUserMedia to reject with NotAllowedError
    (navigator.mediaDevices.getUserMedia as jest.Mock).mockRejectedValueOnce(new DOMException('Permission denied', 'NotAllowedError'));

    render(<CameraRecognition />);

    const startButton = screen.getByText('Start Camera');
    fireEvent.click(startButton);

    // Check for the specific error message
    await waitFor(() => {
      expect(screen.getByText('Camera access was denied. Please allow camera access in your browser settings.')).toBeInTheDocument();
    });
  });

  it('recognizes a food item and displays the result', async () => {
    render(<CameraRecognition />);

    // Start the camera
    const startButton = screen.getByText('Start Camera');
    fireEvent.click(startButton);
    await waitFor(() => expect(screen.getByText('Stop Camera')).toBeEnabled());

    // Click the recognize food button
    const recognizeButton = screen.getByText('Recognize Food');
    fireEvent.click(recognizeButton);

    // Wait for recognition and check for recipe
    await waitFor(() => {
      expect(screen.getByText('Recipe Suggestion:')).toBeInTheDocument();
      expect(screen.getByText('Homemade Pizza')).toBeInTheDocument(); // Since 'pizza' is a fallback
    });
  });

  it('shows a message if no recipe is available', async () => {
    // Mock a different classification result
    const mobilenet = require('@tensorflow-models/mobilenet');
    mobilenet.load.mockResolvedValue({
      classify: jest.fn().mockResolvedValue([
        { className: 'cat', probability: 0.9 },
      ]),
    });

    render(<CameraRecognition />);
    
    const startButton = screen.getByText('Start Camera');
    fireEvent.click(startButton);
    await waitFor(() => expect(screen.getByText('Stop Camera')).toBeEnabled());

    const recognizeButton = screen.getByText('Recognize Food');
    fireEvent.click(recognizeButton);

    // Check for the "no recipe" message
    await waitFor(() => {
      expect(screen.getByText('No recipe available for this food item. Try another food item.')).toBeInTheDocument();
    });
  });
});
