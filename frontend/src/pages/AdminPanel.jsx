import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiUploadCloud,
  FiTrash2,
  FiDatabase,
  FiImage,
  FiFileText,
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const AdminPanel = () => {
  const [categoryName, setCategoryName] = useState('');
  const [textContent, setTextContent] = useState('');
  const [images, setImages] = useState([]);
  const [contentUploading, setContentUploading] = useState(false);

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length !== files.length) {
      toast.error('Only image files are allowed!');
    }

    const newImages = imageFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      preview: URL.createObjectURL(file),
      label: '',
      description: ''
    }));

    setImages(prev => [...prev, ...newImages]);
  };

  const removeImage = (id) => {
    setImages(prev => {
      const img = prev.find(i => i.id === id);
      if (img) URL.revokeObjectURL(img.preview);
      return prev.filter(i => i.id !== id);
    });
  };

  const updateImageLabel = (id, label) => {
    setImages(prev => prev.map(img => 
      img.id === id ? { ...img, label } : img
    ));
  };

  const updateImageDescription = (id, description) => {
    setImages(prev => prev.map(img => 
      img.id === id ? { ...img, description } : img
    ));
  };

  const handleContentUpload = async () => {
    if (!categoryName.trim()) {
      toast.error('Category name is required!');
      return;
    }

    if (!textContent.trim()) {
      toast.error('Text content is required!');
      return;
    }

    if (images.length > 0) {
      const unlabeledImages = images.filter(img => !img.label.trim());
      if (unlabeledImages.length > 0) {
        toast.error('All images must have labels!');
        return;
      }
    }

    setContentUploading(true);

    try {
      const formData = new FormData();
      formData.append('category', categoryName.trim().toLowerCase().replace(/\s+/g, '_'));
      
      if (textContent.trim()) {
        formData.append('text_content', textContent);
      }

      images.forEach((img) => {
        formData.append('images', img.file);
        formData.append('image_labels', img.label);
        formData.append('image_descriptions', img.description || '');
      });

      const response = await fetch('http://localhost:8000/api/v1/admin/upload-content', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Upload failed');
      }

      const result = await response.json();
      
      toast.success(
        `✅ Content uploaded successfully!\n${result.text_chunks} text chunks, ${result.images_saved} images`
      );

      setCategoryName('');
      setTextContent('');
      images.forEach(img => URL.revokeObjectURL(img.preview));
      setImages([]);

    } catch (error) {
      console.error('Upload error:', error);
      toast.error(`❌ Upload failed: ${error.message}`);
    } finally {
      setContentUploading(false);
    }
  };

  const canUpload = categoryName.trim() && textContent.trim();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-gradient-to-r from-primary-600 to-secondary-600 p-3 rounded-xl text-white">
              <FiDatabase className="text-3xl" />
            </div>
            <div>
              <h1 className="text-4xl font-bold gradient-text">MLRIT Content Upload</h1>
              <p className="text-gray-600">Upload and manage content for the MLRIT chatbot knowledge base</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FiFileText className="text-primary-600" />
                Category Name <span className="text-red-500">*</span>
              </h2>
              <input
                type="text"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g., chairman, principal, events, sports_team, campus..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:ring focus:ring-primary-200 text-lg"
              />
              <p className="mt-2 text-sm text-gray-500">
                💡 Enter a category name. Use lowercase with underscores.
              </p>
            </div>

            <div className="card">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FiFileText className="text-primary-600" />
                Text Content <span className="text-red-500">*</span>
              </h2>
              <textarea
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder="Paste your text content here...\n\nExample:\nDr. John Doe is the Chairman of MLRIT. He has 25 years of experience..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:ring focus:ring-primary-200 resize-y text-base font-mono"
                style={{ minHeight: '500px', maxHeight: '800px' }}
              />
              <div className="mt-2 flex justify-between items-center text-sm text-gray-500">
                <span>{textContent.length} characters</span>
                <span>{Math.ceil(textContent.length / 500)} chunks</span>
              </div>
            </div>

            <div className="card">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FiImage className="text-primary-600" />
                Upload Images <span className="text-gray-500 text-sm font-normal">(Optional)</span>
              </h2>

              <label className="border-3 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-primary-400 hover:bg-gray-50 transition-all duration-300 block">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <FiUploadCloud className="text-5xl text-primary-500 mx-auto mb-3" />
                <p className="text-lg font-semibold text-gray-700 mb-1">
                  Click to select images
                </p>
                <p className="text-sm text-gray-500">
                  PNG, JPG, JPEG supported
                </p>
              </label>

              {images.length > 0 && (
                <div className="mt-6 space-y-4">
                  <h3 className="font-semibold text-gray-700">Selected Images ({images.length})</h3>
                  {images.map((img) => (
                    <motion.div
                      key={img.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50"
                    >
                      <div className="flex gap-4">
                        <div className="flex-shrink-0">
                          <img
                            src={img.preview}
                            alt="Preview"
                            className="w-24 h-24 object-cover rounded-lg border-2 border-gray-300"
                          />
                        </div>

                        <div className="flex-1 space-y-3">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                              Label <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={img.label}
                              onChange={(e) => updateImageLabel(img.id, e.target.value)}
                              placeholder="e.g., chairman, principal..."
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring focus:ring-primary-200"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                              Description (Optional)
                            </label>
                            <input
                              type="text"
                              value={img.description}
                              onChange={(e) => updateImageDescription(img.id, e.target.value)}
                              placeholder="Brief description..."
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring focus:ring-primary-200"
                            />
                          </div>
                        </div>

                        <button
                          onClick={() => removeImage(img.id)}
                          className="flex-shrink-0 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all h-fit"
                        >
                          <FiTrash2 className="text-xl" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleContentUpload}
              disabled={contentUploading || !canUpload}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 ${
                contentUploading || !canUpload
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-green-600 to-green-700 text-white hover:shadow-xl hover:scale-[1.02]'
              }`}
            >
              {contentUploading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="spinner w-5 h-5 border-2 border-white"></div>
                  Uploading...
                </span>
              ) : (
                `📤 Upload Content to Database${categoryName ? ` ("${categoryName}")` : ''}`
              )}
            </button>
          </div>

          <div className="space-y-6">
            <div className="card bg-gradient-to-br from-primary-50 to-secondary-50">
              <h3 className="text-lg font-bold mb-4 text-primary-800">📋 How to Use</h3>
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xs">1</span>
                  <p><strong>Category:</strong> Enter name like "chairman", "events"</p>
                </div>
                <div className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xs">2</span>
                  <p><strong>Text:</strong> Paste content in large text box</p>
                </div>
                <div className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xs">3</span>
                  <p><strong>Images:</strong> Upload and label (optional)</p>
                </div>
                <div className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xs">4</span>
                  <p><strong>Upload:</strong> Click button to save to database</p>
                </div>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-green-50 to-teal-50">
              <h3 className="text-lg font-bold mb-3 text-green-800">✨ Examples</h3>
              <div className="space-y-2 text-sm">
                <div className="bg-white/50 p-2 rounded">
                  <p className="font-semibold">principal</p>
                  <p className="text-xs text-gray-600">Principal details + photo</p>
                </div>
                <div className="bg-white/50 p-2 rounded">
                  <p className="font-semibold">events</p>
                  <p className="text-xs text-gray-600">Event info + images</p>
                </div>
                <div className="bg-white/50 p-2 rounded">
                  <p className="font-semibold">sports_team</p>
                  <p className="text-xs text-gray-600">Team info + photos</p>
                </div>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-yellow-50 to-orange-50">
              <h3 className="text-lg font-bold mb-3 text-yellow-800">⚠️ Requirements</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>✓ <strong>Category name</strong> required</li>
                <li>✓ <strong>Text content</strong> required</li>
                <li>✓ <strong>Images</strong> optional</li>
                <li>✓ All images need labels</li>
                <li>✓ Use lowercase categories</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
