'use client'

import { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabase/client';

export default function HomeFeed() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State to manage the detail view modal
  const [selectedProduct, setSelectedProduct] = useState(null);

  // 1. Fetch products from database
  useEffect(() => {
    async function fetchProducts() {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });

      if (!error) setProducts(data);
      setLoading(false);
    }
    fetchProducts();
  }, []);

  // 2. WHERE THE MAGIC HAPPENS: Track Click & Open Modal
  async function handleProductClick(product) {
    // Action A: Instantly open the modal for a fast UI experience
    setSelectedProduct(product);

    // Action B: Silently tell Supabase to increment the click count by 1
    const { error } = await supabase
      .from('products')
      .update({ click_count: product.click_count + 1 })
      .eq('id', product.id);

    if (error) {
      console.error("Failed to update passive analytics:", error.message);
    } else {
      // Local state update so the dashboard reflects the click if viewed again
      setProducts(prevProducts =>
        prevProducts.map(p => p.id === product.id ? { ...p, click_count: p.click_count + 1 } : p)
      );
    }
  }

  if (loading) return <div className="p-4 text-center">Loading items...</div>;

  return (
    <div className="p-4 relative min-h-screen">
      <h2 className="text-xl font-bold mb-4">Muki Market Feed</h2>
      
      <div className="grid grid-cols-2 gap-4">
        {products.map((product) => (
          <div 
            key={product.id} 
            className="border rounded-lg p-3 shadow-sm cursor-pointer hover:shadow-md transition"
            onClick={() => handleProductClick(product)}
          >
            <img 
              src={product.image_url || 'https://via.placeholder.com/150'} 
              alt={product.name} 
              className="w-full h-32 object-cover rounded-md mb-2"
            />
            <h3 className="font-semibold text-sm truncate">{product.name}</h3>
            <p className="text-green-600 font-bold text-sm">{product.price} ETB</p>
          </div>
        ))}
      </div>

      {/* 3. THE DETAIL VIEW MODAL OVERLAY */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
            
            {/* Close Button */}
            <button 
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-xl font-bold"
              onClick={() => setSelectedProduct(null)}
            >
              ✕
            </button>

            {/* Product Image */}
            <img 
              src={selectedProduct.image_url || 'https://via.placeholder.com/150'} 
              alt={selectedProduct.name} 
              className="w-full h-48 object-cover rounded-xl mb-4"
            />

            {/* Product Info */}
            <h3 className="text-lg font-bold mb-1">{selectedProduct.name}</h3>
            <p className="text-xl text-green-600 font-black mb-2">{selectedProduct.price} ETB</p>
            <div className="mb-4">
              <span className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full font-medium">
                Condition: {selectedProduct.status || 'Not Specified'}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 mt-4">
              <button 
                className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-semibold active:scale-95 transition"
                onClick={() => alert('Sending: Is this available?')}
              >
                💬 Ask "Is this available?"
              </button>
              <button 
                className="w-full bg-gray-900 text-white py-2.5 rounded-xl font-semibold active:scale-95 transition"
                onClick={() => alert('Opening Direct Contact...')}
              >
                📞 Direct Contact
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}'use client'

import { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabase/client';

export default function HomeFeed() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State to manage the detail view modal
  const [selectedProduct, setSelectedProduct] = useState(null);

  // 1. Fetch products from database
  useEffect(() => {
    async function fetchProducts() {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });

      if (!error) setProducts(data);
      setLoading(false);
    }
    fetchProducts();
  }, []);

  // 2. WHERE THE MAGIC HAPPENS: Track Click & Open Modal
  async function handleProductClick(product) {
    // Action A: Instantly open the modal for a fast UI experience
    setSelectedProduct(product);

    // Action B: Silently tell Supabase to increment the click count by 1
    const { error } = await supabase
      .from('products')
      .update({ click_count: product.click_count + 1 })
      .eq('id', product.id);

    if (error) {
      console.error("Failed to update passive analytics:", error.message);
    } else {
      // Local state update so the dashboard reflects the click if viewed again
      setProducts(prevProducts =>
        prevProducts.map(p => p.id === product.id ? { ...p, click_count: p.click_count + 1 } : p)
      );
    }
  }

  if (loading) return <div className="p-4 text-center">Loading items...</div>;

  return (
    <div className="p-4 relative min-h-screen">
      <h2 className="text-xl font-bold mb-4">Muki Market Feed</h2>
      
      <div className="grid grid-cols-2 gap-4">
        {products.map((product) => (
          <div 
            key={product.id} 
            className="border rounded-lg p-3 shadow-sm cursor-pointer hover:shadow-md transition"
            onClick={() => handleProductClick(product)}
          >
            <img 
              src={product.image_url || 'https://via.placeholder.com/150'} 
              alt={product.name} 
              className="w-full h-32 object-cover rounded-md mb-2"
            />
            <h3 className="font-semibold text-sm truncate">{product.name}</h3>
            <p className="text-green-600 font-bold text-sm">{product.price} ETB</p>
          </div>
        ))}
      </div>

      {/* 3. THE DETAIL VIEW MODAL OVERLAY */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
            
            {/* Close Button */}
            <button 
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-xl font-bold"
              onClick={() => setSelectedProduct(null)}
            >
              ✕
            </button>

            {/* Product Image */}
            <img 
              src={selectedProduct.image_url || 'https://via.placeholder.com/150'} 
              alt={selectedProduct.name} 
              className="w-full h-48 object-cover rounded-xl mb-4"
            />

            {/* Product Info */}
            <h3 className="text-lg font-bold mb-1">{selectedProduct.name}</h3>
            <p className="text-xl text-green-600 font-black mb-2">{selectedProduct.price} ETB</p>
            <div className="mb-4">
              <span className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full font-medium">
                Condition: {selectedProduct.status || 'Not Specified'}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 mt-4">
              <button 
                className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-semibold active:scale-95 transition"
                onClick={() => alert('Sending: Is this available?')}
              >
                💬 Ask "Is this available?"
              </button>
              <button 
                className="w-full bg-gray-900 text-white py-2.5 rounded-xl font-semibold active:scale-95 transition"
                onClick={() => alert('Opening Direct Contact...')}
              >
                📞 Direct Contact
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}