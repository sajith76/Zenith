import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiUploadCloud, FiImage, FiFileText, FiCheck, FiX, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ContentUploadPanel = () => {
  const [categoryName, setCategoryName] = useState('');
  const [textContent, setTextContent] = useState('');
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);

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

  const handleUpload = async () => {
    // Validate inputs
    if (!categoryName.trim()) {
      toast.error('Please enter a category name!');
      return;
    }

    if (!textContent.trim() && images.length === 0) {
      toast.error('Please provide text content or images to upload!');
      return;
    }

    if (images.length > 0) {
      const unlabeledImages = images.filter(img => !img.label.trim());
      if (unlabeledImages.length > 0) {
        toast.error('All images must have labels!');
        return;
      }
    }

    setUploading(true);

    try {
      // Prepare form data
      const formData = new FormData();
      formData.append('category', categoryName.trim().toLowerCase().replace(/\s+/g, '_'));
      
      if (textContent.trim()) {
        formData.append('text_content', textContent);
      }

      // Add images
      images.forEach((img) => {
        formData.append('images', img.file);
        formData.append('image_labels', img.label);
        formData.append('image_descriptions', img.description || '');
      });

      // Send to API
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

      // Clear form
      setCategoryName('');
      setTextContent('');
      images.forEach(img => URL.revokeObjectURL(img.preview));
      setImages([]);

    } catch (error) {
      console.error('Upload error:', error);
      toast.error(`❌ Upload failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const selectedCategoryInfo = CATEGORIES.find(c => c.value === selectedCategory);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">
            📝 MLRIT Content Upload
          </h1>
          <p className="text-gray-600">
            Upload text and images for the MLRIT chatbot knowledge base
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Category Name Input */}
            <div className="card">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FiFileText className="text-primary-600" />
                Category Name *
              </h2>
              <input
                type="text"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g., management, events, sports, faculty, departments, chairman, principal, about_college, campus_facilities..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:ring focus:ring-primary-200 text-lg"
              />
              <p className="mt-2 text-sm text-gray-500">
                💡 Enter a category name for organizing content. Use lowercase with underscores (e.g., "campus_life", "sports_team").
              </p>
            </div>

            {/* Text Content Input */}
            <div className="card">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FiFileText className="text-primary-600" />
                Text Content (Optional)
              </h2>
              <textarea
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder={`Paste your text content here...\n\nExamples:\n\n"Dr. John Doe is the Chairman of MLRIT. He has 25 years of experience in education and has been instrumental in..."\n\n"The Annual TechFest 2024 will be held on March 15-17. Students can participate in coding competitions, robotics challenges..."\n\n"MLRIT Cricket Team won the Inter-College Championship 2024. The team showed exceptional performance under the captaincy of..."`}
                className="w-full h-96 px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:ring focus:ring-primary-200 resize-y text-base font-mono"
                style={{ minHeight: '400px', maxHeight: '800px' }}
              />
              <div className="mt-2 flex justify-between items-center text-sm text-gray-500">
                <span>{textContent.length} characters</span>
                <span>{Math.ceil(textContent.length / 500)} chunks (approx.)</span>
              </div>
            </div>

            {/* Image Upload Section */}
            <div className="card">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FiImage className="text-primary-600" />
                Upload Images (Optional)
              </h2>

              {/* Image Upload Button */}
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

              {/* Image Preview and Labels */}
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
                        {/* Image Preview */}
                        <div className="flex-shrink-0">
                          <img
                            src={img.preview}
                            alt="Preview"
                            className="w-24 h-24 object-cover rounded-lg border-2 border-gray-300"
                          />
                        </div>

                        {/* Image Details */}
                        <div className="flex-1 space-y-3">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                              Label * (e.g., "chairman", "principal", "techfest_2024")
                            </label>
                            <input
                              type="text"
                              value={img.label}
                              onChange={(e) => updateImageLabel(img.id, e.target.value)}
                              placeholder="Enter image label..."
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

                        {/* Delete Button */}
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

            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={uploading || !categoryName.trim() || (!textContent.trim() && images.length === 0)}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 ${
                uploading || !categoryName.trim() || (!textContent.trim() && images.length === 0)
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-green-600 to-green-700 text-white hover:shadow-xl hover:scale-[1.02]'
              }`}
            >
              {uploading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="spinner w-5 h-5 border-2 border-white"></div>
                  Uploading...
                </span>
              ) : (
                `📤 Upload Content${categoryName ? ` to "${categoryName}"` : ''}`
              )}
            </button>
          </div>

          {/* Right Sidebar - Instructions */}
          <div className="space-y-6">
            <div className="card bg-gradient-to-br from-primary-50 to-secondary-50">
              <h3 className="text-lg font-bold mb-4 text-primary-800">📋 How to Use</h3>
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                    1
                  </span>
                  <p><strong>Create Category:</strong> Enter any category name you want (e.g., "chairman", "sports", "events")</p>
                </div>
                <div className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                    2
                  </span>
                  <p><strong>Add Text:</strong> Paste or type content in the large text box</p>
                </div>
                <div className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                    3
                  </span>
                  <p><strong>Upload Images:</strong> Select PNG/JPG files and label each one</p>
                </div>
                <div className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                    4
                  </span>
                  <p><strong>Submit:</strong> Click upload to add everything to the chatbot</p>
                </div>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-green-50 to-teal-50">
              <h3 className="text-lg font-bold mb-3 text-green-800">✨ Category Examples</h3>
              <div className="space-y-2 text-sm text-gray-700">
                <div className="bg-white/50 p-2 rounded">
                  <p className="font-semibold">chairman</p>
                  <p className="text-xs text-gray-600">Info about chairman + photo</p>
                </div>
                <div className="bg-white/50 p-2 rounded">
                  <p className="font-semibold">principal</p>
                  <p className="text-xs text-gray-600">Principal details + photo</p>
                </div>
                <div className="bg-white/50 p-2 rounded">
                  <p className="font-semibold">events</p>
                  <p className="text-xs text-gray-600">Event announcements + images</p>
                </div>
                <div className="bg-white/50 p-2 rounded">
                  <p className="font-semibold">sports_team</p>
                  <p className="text-xs text-gray-600">Team info + photos</p>
                </div>
                <div className="bg-white/50 p-2 rounded">
                  <p className="font-semibold">campus</p>
                  <p className="text-xs text-gray-600">Campus details + photos</p>
                </div>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-yellow-50 to-orange-50">
              <h3 className="text-lg font-bold mb-3 text-yellow-800">⚠️ Requirements</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>✓ Category name is required</li>
                <li>✓ Provide text OR images (or both)</li>
                <li>✓ All images must have labels</li>
                <li>✓ Use clear, descriptive labels</li>
                <li>✓ Supported formats: PNG, JPG, JPEG</li>
                <li>✓ Text can be any length</li>
              </ul>
            </div>

            <div className="card bg-gradient-to-br from-blue-50 to-indigo-50">
              <h3 className="text-lg font-bold mb-3 text-blue-800">💡 Tips</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• Use lowercase for categories</li>
                <li>• Separate words with underscores</li>
                <li>• Label format: "chairman", "event_2024"</li>
                <li>• More text = better AI responses</li>
                <li>• Images enhance user experience</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentUploadPanel;
