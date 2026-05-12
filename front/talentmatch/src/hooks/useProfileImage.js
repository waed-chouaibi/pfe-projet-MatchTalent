// src/hooks/useProfileImage.js
import { useState, useEffect } from 'react';
import api from '../services/api';

export const useProfileImage = (initialImageUrl, onImageUpdate) => {
  const [imageUrl, setImageUrl] = useState(initialImageUrl);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [imageVersion, setImageVersion] = useState(Date.now());

  useEffect(() => {
    if (initialImageUrl) {
      setImageUrl(initialImageUrl);
      setImageVersion(Date.now());
    }
  }, [initialImageUrl]);

  const getImageWithCacheBuster = () => {
    if (!imageUrl) return null;
    // Add cache-busting parameter
    return `${imageUrl}?v=${imageVersion}`;
  };

  const uploadImage = async (file) => {
    // Validate file
    if (!file) {
      setError('No file selected');
      return false;
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please select a valid image file (JPEG, PNG, GIF, or WEBP)');
      return false;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size should be less than 5MB');
      return false;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      setIsUploading(true);
      setError(null);
      setUploadProgress(0);

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 100);

      const response = await api.UploadImage(formData);
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (response.data?.success && response.data?.url) {
        const fullUrl = response.data.url;
        console.log('✅ Image uploaded successfully:', fullUrl);
        
        // Update profile with new image URL
        const updateResponse = await api.UpdateProfile({ imageURL: fullUrl });
        
        if (updateResponse.data?.success) {
          setImageUrl(fullUrl);
          setImageVersion(Date.now());
          
          if (onImageUpdate) {
            onImageUpdate(fullUrl);
          }
          
          return true;
        } else {
          throw new Error(updateResponse.data?.message || 'Failed to update profile');
        }
      } else {
        throw new Error(response.data?.message || 'Failed to upload image');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload image');
      return false;
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  return {
    imageUrl: getImageWithCacheBuster(),
    originalUrl: imageUrl,
    isUploading,
    uploadProgress,
    error,
    uploadImage,
    setError,
  };
};