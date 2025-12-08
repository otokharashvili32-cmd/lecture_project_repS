// Admin Panel Component
// Allows admin users to manage website images (hero backgrounds)

import { useState, useEffect } from 'react'

function AdminPanel({ currentUser, onImagesUpdate }) {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [showPanel, setShowPanel] = useState(false)

  // Fetch images from backend
  const fetchImages = async () => {
    try {
      const response = await fetch(`http://localhost:3000/admin/images?email=${encodeURIComponent(currentUser.email)}&type=hero`, {
        headers: {
          'X-User-Email': currentUser.email,
        },
      })
      if (!response.ok) {
        throw new Error('Failed to fetch images')
      }
      const data = await response.json()
      setImages(data.images || [])
      
      // Update parent component with new images
      if (onImagesUpdate) {
        onImagesUpdate(data.images.map(img => img.image_url))
      }
    } catch (err) {
      setError(err.message || 'Failed to load images')
      console.error('Error fetching images:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (currentUser?.isAdmin && showPanel) {
      fetchImages()
    }
  }, [currentUser, showPanel])

  // Handle image upload
  const handleImageUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setUploading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('image', file)
      formData.append('email', currentUser.email)
      formData.append('image_type', 'hero')

      const response = await fetch('http://localhost:3000/admin/images', {
        method: 'POST',
        headers: {
          'X-User-Email': currentUser.email,
        },
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || 'Failed to upload image')
      }

      // Refresh images list
      await fetchImages()
      
      // Reset file input
      event.target.value = ''
    } catch (err) {
      setError(err.message || 'Failed to upload image')
      console.error('Error uploading image:', err)
    } finally {
      setUploading(false)
    }
  }

  // Handle image deletion
  const handleDeleteImage = async (imageId) => {
    if (!confirm('Are you sure you want to delete this image?')) {
      return
    }

    try {
      const response = await fetch(`http://localhost:3000/admin/images/${imageId}?email=${encodeURIComponent(currentUser.email)}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Email': currentUser.email,
        },
        body: JSON.stringify({ email: currentUser.email }),
      })

      if (!response.ok) {
        throw new Error('Failed to delete image')
      }

      // Refresh images list
      await fetchImages()
    } catch (err) {
      setError(err.message || 'Failed to delete image')
      console.error('Error deleting image:', err)
    }
  }

  // Handle reorder
  const handleReorder = async (imageId, newOrder) => {
    try {
      const response = await fetch(`http://localhost:3000/admin/images/${imageId}/order?email=${encodeURIComponent(currentUser.email)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Email': currentUser.email,
        },
        body: JSON.stringify({
          email: currentUser.email,
          display_order: newOrder,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update order')
      }

      await fetchImages()
    } catch (err) {
      setError(err.message || 'Failed to update order')
      console.error('Error updating order:', err)
    }
  }

  if (!currentUser?.isAdmin) {
    return null
  }

  return (
    <>
      {/* Admin Panel Toggle Button */}
      <button
        onClick={() => setShowPanel(!showPanel)}
        style={{
          position: 'fixed',
          bottom: '20px',
          left: '20px',
          zIndex: 1001,
          padding: '12px 20px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          fontSize: '0.9rem',
          fontWeight: '600',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
          transition: 'all 0.3s ease',
        }}
        onMouseEnter={(e) => {
          e.target.style.transform = 'scale(1.05)'
          e.target.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.4)'
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = 'scale(1)'
          e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)'
        }}
      >
        {showPanel ? '👑 Close Admin' : '👑 Admin Panel'}
      </button>

      {/* Admin Panel */}
      {showPanel && (
        <div
          style={{
            position: 'fixed',
            bottom: '80px',
            left: '20px',
            width: '400px',
            maxHeight: '70vh',
            overflowY: 'auto',
            background: 'rgba(15, 23, 42, 0.95)',
            border: '2px solid rgba(220, 38, 38, 0.5)',
            borderRadius: '16px',
            padding: '20px',
            zIndex: 1000,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <h2 style={{ margin: '0 0 16px', color: '#fca5a5', fontSize: '1.3rem' }}>
            👑 Admin Panel - Image Management
          </h2>

          {/* Upload Section */}
          <div style={{ marginBottom: '20px' }}>
            <label
              style={{
                display: 'block',
                marginBottom: '8px',
                color: 'rgba(248, 250, 252, 0.9)',
                fontSize: '0.9rem',
              }}
            >
              Upload New Hero Image:
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploading}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                background: 'rgba(255, 255, 255, 0.1)',
                color: '#f9fafb',
                fontSize: '0.85rem',
                cursor: uploading ? 'not-allowed' : 'pointer',
              }}
            />
            {uploading && (
              <div style={{ marginTop: '8px', color: '#fbbf24', fontSize: '0.85rem' }}>
                Uploading...
              </div>
            )}
          </div>

          {/* Error Display */}
          {error && (
            <div
              style={{
                padding: '10px',
                marginBottom: '16px',
                background: 'rgba(239, 68, 68, 0.2)',
                border: '1px solid rgba(239, 68, 68, 0.5)',
                borderRadius: '8px',
                color: '#fca5a5',
                fontSize: '0.85rem',
              }}
            >
              {error}
            </div>
          )}

          {/* Images List */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '20px', color: 'rgba(248, 250, 252, 0.7)' }}>
              Loading images...
            </div>
          ) : images.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px', color: 'rgba(248, 250, 252, 0.7)' }}>
              No images found. Upload your first image!
            </div>
          ) : (
            <div>
              <h3 style={{ margin: '0 0 12px', color: 'rgba(248, 250, 252, 0.9)', fontSize: '1rem' }}>
                Current Hero Images ({images.length}):
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {images.map((image, index) => (
                  <div
                    key={image.id}
                    style={{
                      padding: '12px',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '12px',
                    }}
                  >
                    <div style={{ marginBottom: '8px' }}>
                      <img
                        src={image.image_url}
                        alt={`Hero ${index + 1}`}
                        style={{
                          width: '100%',
                          height: '120px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          border: '2px solid rgba(255, 255, 255, 0.2)',
                        }}
                      />
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <div style={{ fontSize: '0.8rem', color: 'rgba(248, 250, 252, 0.7)' }}>
                        Order: {image.display_order}
                      </div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {index > 0 && (
                          <button
                            onClick={() => handleReorder(image.id, image.display_order - 1)}
                            style={{
                              padding: '4px 8px',
                              fontSize: '0.75rem',
                              background: 'rgba(255, 255, 255, 0.1)',
                              border: '1px solid rgba(255, 255, 255, 0.2)',
                              borderRadius: '6px',
                              color: '#f9fafb',
                              cursor: 'pointer',
                            }}
                          >
                            ↑
                          </button>
                        )}
                        {index < images.length - 1 && (
                          <button
                            onClick={() => handleReorder(image.id, image.display_order + 1)}
                            style={{
                              padding: '4px 8px',
                              fontSize: '0.75rem',
                              background: 'rgba(255, 255, 255, 0.1)',
                              border: '1px solid rgba(255, 255, 255, 0.2)',
                              borderRadius: '6px',
                              color: '#f9fafb',
                              cursor: 'pointer',
                            }}
                          >
                            ↓
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteImage(image.id)}
                          style={{
                            padding: '4px 8px',
                            fontSize: '0.75rem',
                            background: 'rgba(239, 68, 68, 0.3)',
                            border: '1px solid rgba(239, 68, 68, 0.5)',
                            borderRadius: '6px',
                            color: '#fca5a5',
                            cursor: 'pointer',
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  )
}

export default AdminPanel

