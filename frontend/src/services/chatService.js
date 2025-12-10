import api from './api';

/**
 * Chat Service
 * Handles all chat-related API calls
 */

// Send chat message
export const sendChatMessage = async (question, useRag = true, conversationHistory = []) => {
  try {
    const response = await api.post('/api/v1/chat/', {
      question,
      use_rag: useRag,
      conversation_history: conversationHistory,
    });
    return response.data;
  } catch (error) {
    console.error('Error sending chat message:', error);
    throw error;
  }
};

/**
 * Document Service
 * Handles PDF uploads and document management
 */

// Upload PDF document
export const uploadPDF = async (file, metadata = {}) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    // Add metadata
    Object.keys(metadata).forEach(key => {
      formData.append(key, metadata[key]);
    });

    const response = await api.post('/api/v1/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error uploading PDF:', error);
    throw error;
  }
};

// Index document to vector store
export const indexDocument = async (documentId, namespace) => {
  try {
    const response = await api.post('/api/v1/documents/index', {
      document_id: documentId,
      namespace,
    });
    return response.data;
  } catch (error) {
    console.error('Error indexing document:', error);
    throw error;
  }
};

// Get all documents
export const getDocuments = async () => {
  try {
    const response = await api.get('/api/v1/documents/');
    return response.data;
  } catch (error) {
    console.error('Error fetching documents:', error);
    throw error;
  }
};

// Delete document
export const deleteDocument = async (documentId) => {
  try {
    const response = await api.delete(`/api/v1/documents/${documentId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting document:', error);
    throw error;
  }
};

/**
 * Events Service
 */
export const getUpcomingEvents = async () => {
  try {
    const response = await api.get('/api/v1/events/upcoming');
    return response.data;
  } catch (error) {
    console.error('Error fetching events:', error);
    throw error;
  }
};

/**
 * Placements Service
 */
export const getPlacementStats = async () => {
  try {
    const response = await api.get('/api/v1/placements/');
    return response.data;
  } catch (error) {
    console.error('Error fetching placement stats:', error);
    throw error;
  }
};

/**
 * Health Check
 */
export const checkHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Error checking health:', error);
    throw error;
  }
};
