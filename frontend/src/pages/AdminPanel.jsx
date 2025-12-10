import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import {
  FiUploadCloud,
  FiFile,
  FiTrash2,
  FiCheck,
  FiX,
  FiDatabase,
  FiLayers,
} from 'react-icons/fi';
import { AiOutlineFilePdf } from 'react-icons/ai';
import toast from 'react-hot-toast';
import { uploadPDF, indexDocument, getDocuments, deleteDocument } from '../services/chatService';

const AdminPanel = () => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState([]);
  const [selectedNamespace, setSelectedNamespace] = useState('events');

  // Available namespaces
  const namespaces = [
    { value: 'events', label: '📅 Events', color: 'bg-blue-500' },
    { value: 'placements', label: '🎓 Placements', color: 'bg-green-500' },
    { value: 'interviews', label: '💼 Interviews', color: 'bg-purple-500' },
    { value: 'internships', label: '🚀 Internships', color: 'bg-yellow-500' },
    { value: 'skills', label: '📚 Skills', color: 'bg-red-500' },
    { value: 'resume_guides', label: '📝 Resume Guides', color: 'bg-indigo-500' },
    { value: 'clubs', label: '🎭 Clubs', color: 'bg-pink-500' },
    { value: 'scholarships', label: '💰 Scholarships', color: 'bg-teal-500' },
  ];

  // Dropzone configuration
  const onDrop = useCallback((acceptedFiles) => {
    const pdfFiles = acceptedFiles.filter((file) => file.type === 'application/pdf');
    
    if (pdfFiles.length !== acceptedFiles.length) {
      toast.error('Only PDF files are allowed!');
    }

    setFiles((prev) => [
      ...prev,
      ...pdfFiles.map((file) => ({
        file,
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        status: 'pending', // pending, uploading, success, error
        namespace: selectedNamespace,
      })),
    ]);
  }, [selectedNamespace]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
    },
    multiple: true,
  });

  // Remove file from list
  const removeFile = (id) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  // Upload all files
  const handleUploadAll = async () => {
    if (files.length === 0) {
      toast.error('No files to upload!');
      return;
    }

    setUploading(true);

    for (const fileObj of files) {
      try {
        // Update status to uploading
        setFiles((prev) =>
          prev.map((f) => (f.id === fileObj.id ? { ...f, status: 'uploading' } : f))
        );

        // Upload PDF - Now automatically indexes!
        const uploadResponse = await uploadPDF(fileObj.file, {
          namespace: fileObj.namespace,
          title: fileObj.name,
        });

        // Show detailed success message
        const stats = `${uploadResponse.indexed_chunks}/${uploadResponse.total_chunks} chunks (${uploadResponse.success_rate})`;
        toast.success(`✅ ${fileObj.name} uploaded & indexed to ${fileObj.namespace}! ${stats}`);

        // Update status to success
        setFiles((prev) =>
          prev.map((f) => (f.id === fileObj.id ? { ...f, status: 'success' } : f))
        );
      } catch (error) {
        console.error('Upload error:', error);
        const errorMsg = error.response?.data?.detail || 'Upload failed';
        toast.error(`❌ ${fileObj.name}: ${errorMsg}`);
        
        // Update status to error
        setFiles((prev) =>
          prev.map((f) => (f.id === fileObj.id ? { ...f, status: 'error' } : f))
        );
      }
    }

    setUploading(false);
    
    // Clear successful uploads
    setTimeout(() => {
      setFiles((prev) => prev.filter((f) => f.status !== 'success'));
    }, 2000);
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-gradient-to-r from-primary-600 to-secondary-600 p-3 rounded-xl text-white">
              <FiDatabase className="text-3xl" />
            </div>
            <div>
              <h1 className="text-4xl font-bold gradient-text">Admin Panel</h1>
              <p className="text-gray-600">Upload and manage PDF documents for the chatbot knowledge base</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Section - Upload */}
          <div className="lg:col-span-2 space-y-6">
            {/* Namespace Selector */}
            <div className="card">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FiLayers className="text-primary-600" />
                Select Document Category
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {namespaces.map((ns) => (
                  <button
                    key={ns.value}
                    onClick={() => setSelectedNamespace(ns.value)}
                    className={`px-4 py-3 rounded-lg font-semibold transition-all duration-300 ${
                      selectedNamespace === ns.value
                        ? `${ns.color} text-white shadow-lg scale-105`
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {ns.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dropzone */}
            <div className="card">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FiUploadCloud className="text-primary-600" />
                Upload PDF Documents
              </h2>

              <div
                {...getRootProps()}
                className={`border-3 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300 ${
                  isDragActive
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
                }`}
              >
                <input {...getInputProps()} />
                <motion.div
                  animate={{ y: isDragActive ? -10 : 0 }}
                  className="flex flex-col items-center gap-4"
                >
                  <AiOutlineFilePdf className="text-6xl text-primary-500" />
                  {isDragActive ? (
                    <p className="text-lg font-semibold text-primary-600">Drop your PDF files here!</p>
                  ) : (
                    <>
                      <p className="text-lg font-semibold text-gray-700">
                        Drag & drop PDF files here
                      </p>
                      <p className="text-sm text-gray-500">or click to browse</p>
                    </>
                  )}
                  <div className="px-6 py-2 bg-primary-600 text-white rounded-lg font-semibold">
                    Choose Files
                  </div>
                </motion.div>
              </div>
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="card">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <FiFile className="text-primary-600" />
                    Selected Files ({files.length})
                  </h2>
                  <button
                    onClick={handleUploadAll}
                    disabled={uploading}
                    className={`px-6 py-2 rounded-lg font-semibold transition-all duration-300 ${
                      uploading
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-green-600 to-green-700 text-white hover:shadow-lg hover:scale-105'
                    }`}
                  >
                    {uploading ? 'Uploading...' : '📤 Upload All'}
                  </button>
                </div>

                <div className="space-y-3">
                  {files.map((fileObj) => (
                    <motion.div
                      key={fileObj.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <AiOutlineFilePdf className="text-3xl text-red-500 flex-shrink-0" />
                      
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 truncate">{fileObj.name}</p>
                        <div className="flex items-center gap-3 text-sm text-gray-500">
                          <span>{formatFileSize(fileObj.size)}</span>
                          <span>•</span>
                          <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded text-xs font-semibold">
                            {fileObj.namespace}
                          </span>
                        </div>
                      </div>

                      {/* Status */}
                      <div className="flex items-center gap-2">
                        {fileObj.status === 'pending' && (
                          <button
                            onClick={() => removeFile(fileObj.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                          >
                            <FiTrash2 className="text-xl" />
                          </button>
                        )}
                        {fileObj.status === 'uploading' && (
                          <div className="spinner w-6 h-6 border-2"></div>
                        )}
                        {fileObj.status === 'success' && (
                          <div className="p-2 bg-green-100 text-green-600 rounded-full">
                            <FiCheck className="text-xl" />
                          </div>
                        )}
                        {fileObj.status === 'error' && (
                          <div className="p-2 bg-red-100 text-red-600 rounded-full">
                            <FiX className="text-xl" />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Section - Instructions */}
          <div className="space-y-6">
            <div className="card bg-gradient-to-br from-primary-50 to-secondary-50">
              <h3 className="text-lg font-bold mb-4 text-primary-800">📖 Instructions</h3>
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                    1
                  </span>
                  <p>Select the appropriate category for your document</p>
                </div>
                <div className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                    2
                  </span>
                  <p>Upload only <strong>text-based PDF files</strong></p>
                </div>
                <div className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                    3
                  </span>
                  <p>Multiple files can be uploaded at once</p>
                </div>
                <div className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                    4
                  </span>
                  <p>Documents are automatically indexed for RAG search</p>
                </div>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-yellow-50 to-orange-50">
              <h3 className="text-lg font-bold mb-3 text-yellow-800">⚠️ Important Notes</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Only text-based PDFs are supported</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Scanned images won't work (OCR not supported)</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Maximum file size: 10MB per file</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Documents are chunked into 1000-character segments</span>
                </li>
              </ul>
            </div>

            <div className="card bg-gradient-to-br from-green-50 to-teal-50">
              <h3 className="text-lg font-bold mb-3 text-green-800">✅ Supported Content</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>✓ Event announcements</li>
                <li>✓ Placement reports</li>
                <li>✓ Company information</li>
                <li>✓ Interview guides</li>
                <li>✓ Internship details</li>
                <li>✓ Skill roadmaps</li>
                <li>✓ Resume templates</li>
                <li>✓ Scholarship forms</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
