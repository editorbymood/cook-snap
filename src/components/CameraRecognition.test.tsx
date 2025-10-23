
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CameraRecognition from './CameraRecognition';
import * as tf from '@tensorflow/tfjs';
import * as mobilenet from '@tensorflow-models/mobilenet';

// Mock the dependencies
jest.mock('@tensorflow/tfjs', () => ({
  ready: jest.fn(),
}));

jest.mock('@tensorflow-models/mobilenet', () => ({
  load: jest.fn(),
}));

const mockClassify = jest.fn();

describe('CameraRecognition', () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();

    // Mock the MobileNet model
    (mobilenet.load as jest.Mock).mockResolvedValue({
      classify: mockClassify,
    });

    // Mock navigator.mediaDevices.getUserMedia
    Object.defineProperty(navigator, 'mediaDevices', {
      writable: true,
      value: {
        getUserMedia: jest.fn().mockResolvedValue({
          getTracks: () => [{ stop: jest.fn() }],
        }),
      },
    });
  });

  test('should render the component and load the model', async () => {
    render(<CameraRecognition />);
    
    expect(screen.getByText('Food Recognition & Recipe Finder')).toBeInTheDocument();
    expect(await screen.findByText('Start Camera')).toBeInTheDocument();
  });

  test('should start and stop the camera', async () => {
    render(<CameraRecognition />);
    
    // Start camera
    fireEvent.click(await screen.findByText('Start Camera'));
    await waitFor(() => {
      expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalledWith({
        video: {
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });
    });

    // Stop camera
    fireEvent.click(screen.getByText('Stop Camera'));
    // You might need to add assertions here based on your implementation of stopCamera
  });

  test('should recognize food and display recipe and nutritional data', async () => {
    mockClassify.mockResolvedValue([
      { className: 'hamburger', probability: 0.9 },
    ]);

    render(<CameraRecognition />);
    
    // Start camera
    fireEvent.click(await screen.findByText('Start Camera'));
    
    // Recognize food
    fireEvent.click(screen.getByText('Recognize Food'));

    // Wait for predictions, recipe, and nutritional data
    await waitFor(() => {
      expect(screen.getByText('Predictions:')).toBeInTheDocument();
      expect(screen.getByText('hamburger')).toBeInTheDocument();
      expect(screen.getByText('Classic Hamburger')).toBeInTheDocument();
      expect(screen.getByText('Nutritional Information')).toBeInTheDocument();
      expect(screen.getByText('Calories: 500')).toBeInTheDocument();
    });
  });

  test('should show an error if the model fails to load', async () => {
    (mobilenet.load as jest.Mock).mockRejectedValue(new Error('Model loading failed'));
    render(<CameraRecognition />);
    
    expect(await screen.findByText('Failed to load the AI model. Please try refreshing the page.')).toBeInTheDocument();
  });
});
