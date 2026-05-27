'use client'

import { useState, useEffect } from 'react';
import { checkAndCreateProduct } from '@/app/actions/products';

export default function FloatingActionButton() {
  const [tgId, setTgId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  
  // Form input fields state
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [status, setStatus] = useState('New');

  // Retrieve the user's real Telegram ID when the Mini App loads
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const user = window.Telegram.WebApp.initDataUnsafe?.user;
      if (user?.id) {
        setTgId(user.id);
      } else {
        setTgId(12345678); // Dummy fallback ID for testing on localhost desktop
      }
    }
  }, []);

  // Handle checking permissions when clicking the (+) button
  async function handlePlusButtonClick() {
    // If you want to check before showing the form:
    // For now, since everyone has can_post = true, we can open the form straight away!
    setIsFormOpen(true);
  }

  // Handle submitting the new product form
  async function handleSubmitProduct(e) {
    e.preventDefault();
    
    const productData = {
      name,
      price: parseFloat(price),
      status,
      imageUrl: '' // You can integrate Supabase Storage bucket URLs here later
    };

    const result = await checkAndCreateProduct(tgId, productData);

    if (result.success) {
      alert("Product posted successfully!");
      setIsFormOpen(false);
      // Reset form fields
      setName('');
      setPrice('');
    } else if (result.requiresSubscription) {
      // If can_post is false, the gate triggers this paywall view
      setIsFormOpen(false);
      setShowPaywall(true);
    } else {
      alert("Error: " + result.error);
    }
  }

  return (
    <>
      {/* THE FLOATING UNIVERSAL (+) BUTTON */}
      <button 
        onClick={handlePlusButtonClick}
        className="fixed bottom-6 right-6 bg-blue-600 text-white w-14 h-14 rounded-full text-3xl font-light shadow-xl hover:bg-blue-700 active:scale-95 transition-transform flex items-center justify-center z-40"
      >
        +
      </button>

      {/* PRODUCT SUBMISSION FORM MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleSubmitProduct} className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl relative">
            <button type="button" onClick={() => setIsFormOpen(false)} className="absolute top-4 right-4 text-gray-500">✕</button>
            <h3 className="text-lg font-bold mb-4">Post a New Product</h3>
            
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full border rounded-xl p-2 mb-3" />

            <label className="block text-sm font-medium text-gray-700 mb-1">Price (ETB)</label>
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required className="w-full border rounded-xl p-2 mb-3" />

            <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full border rounded-xl p-2 mb-4">
              <option value="New">New</option>
              <option value="Used">Used</option>
            </select>

            <button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-semibold">
              Submit Listing
            </button>
          </form>
        </div>
      )}

      {/* FUTURE REVENUE PAYWALL MODAL */}
      {showPaywall && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl text-center relative">
            <button onClick={() => setShowPaywall(false)} className="absolute top-4 right-4 text-gray-500">✕</button>
            <div className="text-4xl mb-2">⭐</div>
            <h3 className="text-lg font-bold mb-2">Premium Posting Required</h3>
            <p className="text-gray-600 text-sm mb-4">Your free posting period has ended. Send your monthly payment transaction confirmation to our admin bot to unlock unlimited access.</p>
            <button onClick={() => window.open('https://t.me/YourAdminBot')} className="w-full bg-amber-500 text-white py-2.5 rounded-xl font-semibold">
              Contact Admin Bot
            </button>
          </div>
        </div>
      )}
    </>
  );
}