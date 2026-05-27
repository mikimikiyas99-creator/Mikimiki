import React, { useState, useEffect } from "react";
import { Product, User, PlatformSettings } from "../types";
import { X, Send, Tag, UploadCloud } from "lucide-react";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (productData: Partial<Product>) => void;
  currentUser: User | null;
  categories: string[];
  settings?: PlatformSettings;
  triggerHaptic?: (type?: "light" | "medium" | "heavy" | "success" | "warning" | "error") => void;
}

const CATEGORY_PRESETS: Record<string, { image: string; specs: Record<string, string> }> = {
  Phones: {
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800",
    specs: {
      "Processor": "A15 Bionic",
      "RAM": "8GB RAM",
      "Storage": "128GB",
      "Battery": "4500 mAh",
      "Display": "6.1 inch Liquid Retina",
    },
  },
  Laptops: {
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=800",
    specs: {
      "Processor": "Intel Core i7",
      "RAM": "16GB RAM",
      "Storage": "512GB SSD",
      "GPU": "RTX 3050",
    },
  },
  Shoes: {
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800",
    specs: {
      "Brand": "Nike Air",
      "Size": "42",
      "Color": "Scarlet Crimson",
      "Material": "Mesh Breathing Fibers",
    },
  },
};

export default function AddProductModal({
  isOpen,
  onClose,
  onSubmit,
  currentUser,
  categories = ["Phones", "Laptops", "Shoes"],
  settings,
  triggerHaptic,
}: AddProductModalProps) {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Phones");
  const [condition, setCondition] = useState<"New" | "Used">("New");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [inputUrl, setInputUrl] = useState("");
  const [specs, setSpecs] = useState<Record<string, string>>({});
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    if (categories && categories.length > 0 && !categories.includes(category)) {
      setCategory(categories[0]);
    }
  }, [categories]);

  useEffect(() => {
    // Generate default specs & image preset when category changes
    const preset = (settings?.category_presets && settings.category_presets[category]) || CATEGORY_PRESETS[category];
    if (preset) {
      setSpecs(preset.specs);
      setImages([preset.image]);
    } else {
      setSpecs({});
      setImages([]);
    }
  }, [category, settings]);

  if (!isOpen || !currentUser) return null;

  const handleSpecChange = (key: string, value: string) => {
    setSpecs((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleMultipleImageFiles = (files: File[]) => {
    const validFiles = files.filter(file => file.type.startsWith("image/"));
    if (validFiles.length === 0) {
      alert("Please select a valid image file.");
      return;
    }

    const currentCount = images.length;
    const remainingSlots = 4 - currentCount;
    if (remainingSlots <= 0) {
      alert("Maximum limit of 4 photos has been reached!");
      return;
    }

    const filesToUpload = validFiles.slice(0, remainingSlots);
    if (validFiles.length > remainingSlots) {
      alert(`Photo limit exceeded. Only the first ${remainingSlots} photo(s) have been loaded.`);
    }

    filesToUpload.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImages((prev) => {
            if (prev.length >= 4) return prev;
            return [...prev, event.target!.result as string];
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files) {
      handleMultipleImageFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleMultipleImageFiles(Array.from(e.target.files));
    }
  };

  const handleAddUrl = () => {
    if (triggerHaptic) triggerHaptic("light");
    const trimmed = inputUrl.trim();
    if (!trimmed) return;
    if (images.length >= 4) {
      alert("Maximum limit of 4 photos reached!");
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setInputUrl("");
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (triggerHaptic) triggerHaptic("success");
    
    // Parse numeric price
    const parsedNumeric = parseInt(price.replace(/[^0-9]/g, "")) || 0;
    const finalFormattedPrice = price.toLowerCase().includes("etb") 
      ? price 
      : parsedNumeric === 0 
      ? price 
      : `${parsedNumeric.toLocaleString()} ETB`;

    const finalImages = images.length > 0 ? images : [CATEGORY_PRESETS[category]?.image || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800"];

    onSubmit({
      name: title, // Primary column in supabase
      title: title, // Legacy matching property aliases
      price: finalFormattedPrice,
      priceNumeric: parsedNumeric,
      category,
      condition,
      description,
      image: finalImages[0],
      image_urls: finalImages, // Primary column array in supabase
      images: finalImages, // Legacy matching property aliases
      specs,
      seller_id: currentUser.id,
      seller_username: `@${currentUser.username}`,
    });

    // Reset fields on submit
    setTitle("");
    setPrice("");
    setDescription("");
    setImages([]);
    setInputUrl("");
  };

  const handleClose = () => {
    if (triggerHaptic) triggerHaptic("light");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div className="absolute inset-0" onClick={handleClose} />

      <div className="relative bg-white w-full max-w-md p-6 rounded-2xl border border-slate-200 shadow-2xl z-10 overflow-y-auto max-h-[90vh]">
        
        {/* Header bar */}
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-1.5 text-left">
            <Tag size={16} className="text-blue-600" />
            <h2 className="font-black text-slate-800 text-xs uppercase tracking-wider">Post New Advertisement</h2>
          </div>
          <button
            onClick={handleClose}
            type="button"
            className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition-transform"
          >
            <X size={15} />
          </button>
        </div>

        {/* Input fields form */}
        <form onSubmit={handleFormSubmit} className="space-y-4 text-left">
          
          <div>
            <label className="text-[9px] uppercase text-slate-450 font-black block mb-1">Product Name</label>
            <input
              type="text"
              id="input-product-name"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 text-xs rounded-xl focus:outline-none"
              placeholder="e.g. iPhone 15 Pro, Nike Dunk Dunk..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] uppercase text-slate-450 font-black block mb-1">Category</label>
              <select
                id="select-product-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-2 py-2 text-xs rounded-xl focus:outline-none uppercase font-bold tracking-wider"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[9px] uppercase text-slate-455 font-black block mb-1">Condition</label>
              <div className="grid grid-cols-2 bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs text-slate-600">
                <button
                  type="button"
                  onClick={() => setCondition("New")}
                  className={`py-1 rounded-lg text-center font-bold transition-all cursor-pointer ${
                    condition === "New" ? "bg-emerald-600 text-white shadow-sm" : "hover:text-slate-800"
                  }`}
                >
                  New
                </button>
                <button
                  type="button"
                  onClick={() => setCondition("Used")}
                  className={`py-1 rounded-lg text-center font-bold transition-all cursor-pointer ${
                    condition === "Used" ? "bg-blue-600 text-white shadow-sm" : "hover:text-slate-800"
                  }`}
                >
                  Used
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="text-[9px] uppercase text-slate-450 font-black block mb-1">Price (ETB)</label>
            <input
              type="text"
              id="input-product-price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 text-xs rounded-xl font-mono"
              placeholder="e.g. 45000"
              required
            />
          </div>

          {/* Photo Uploader Component */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[9px] uppercase text-slate-450 font-black block">Product Photos (Max 4)</label>
              <span className="text-[8px] text-slate-400 font-bold uppercase">PNG, JPG, WEBP</span>
            </div>

            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-4.5 text-center transition-all ${
                dragActive ? "border-blue-500 bg-blue-50/50" : "border-slate-200 bg-slate-50/50 hover:bg-slate-50"
              }`}
            >
              <input
                type="file"
                id="file-upload-input"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="file-upload-input" className="cursor-pointer flex flex-col items-center justify-center">
                <UploadCloud size={20} className="text-slate-400 mb-1" />
                <span className="text-[11px] font-bold text-slate-700">Drag images here, or <span className="text-blue-605 underline text-blue-600 font-extrabold">click upload</span></span>
              </label>
            </div>

            {/* Thumbnail previews */}
            {images.length > 0 && (
              <div className="mt-3.5 flex flex-wrap gap-2">
                {images.map((img, idx) => (
                  <div key={idx} className="relative w-14 h-14 rounded-xl overflow-hidden border border-slate-200">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages(prev => prev.filter((_, i) => i !== idx))}
                      className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full p-0.5"
                    >
                      <X size={8} />
                    </button>
                    {idx === 0 && (
                      <div className="absolute bottom-0 inset-x-0 bg-blue-600 text-[6px] text-white font-black uppercase text-center py-0.5">Cover</div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="Or paste image URL link..."
                className="flex-grow bg-slate-50 border border-slate-200 px-3 py-1.5 text-[10px] rounded-xl font-mono"
              />
              <button
                type="button"
                onClick={handleAddUrl}
                className="bg-blue-50 hover:bg-blue-100 text-blue-650 border border-blue-100 px-3.5 rounded-xl text-[10px] font-bold uppercase transition-all"
              >
                Add Link
              </button>
            </div>
          </div>

          {/* Item specifications card */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left">
            <span className="text-[9px] uppercase tracking-widest text-slate-500 font-black block mb-2">Item Specifications</span>
            
            {Object.keys(specs).length > 0 ? (
              <div className="grid grid-cols-2 gap-2.5 mb-3">
                {Object.entries(specs).map(([key, val]) => (
                  <div key={key} className="relative">
                    <label className="text-[8px] uppercase text-slate-400 font-bold block mb-0.5">{key}</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => handleSpecChange(key, e.target.value)}
                        className="w-full bg-white border border-slate-200 px-2 py-1.5 text-[10px] rounded-lg text-slate-800 pr-5 focus:outline-none focus:border-blue-500/40"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (triggerHaptic) triggerHaptic("light");
                          const next = { ...specs };
                          delete next[key];
                          setSpecs(next);
                        }}
                        className="absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500 text-[12px] p-0.5"
                        title="Remove spec"
                      >
                        &times;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[9px] text-slate-400 mb-2">No specifications added yet. Add detailed specs like RAM & Processor below!</p>
            )}

            {/* Quick add spec keys + custom input */}
            <div className="border-t border-slate-200 pt-3">
              <span className="text-[8px] uppercase text-slate-400 font-bold block mb-1.5">Quick Add Specifications:</span>
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {["Processor", "RAM", "Storage", "Battery", "Display"].map((qKey) => {
                  const alreadyHas = Object.keys(specs).some(k => k.toLowerCase() === qKey.toLowerCase());
                  return (
                    <button
                      key={qKey}
                      type="button"
                      disabled={alreadyHas}
                      onClick={() => {
                        if (triggerHaptic) triggerHaptic("light");
                        setSpecs(prev => ({ ...prev, [qKey]: "" }));
                      }}
                      className={`px-2 py-1 rounded-lg text-[9px] font-bold ${
                        alreadyHas 
                          ? "bg-slate-100 text-slate-400 border border-slate-150 cursor-not-allowed" 
                          : "bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-150 cursor-pointer"
                      }`}
                    >
                      + {qKey}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic custom specification input helper */}
              <div className="flex gap-1.5 items-end">
                <div className="w-1/3">
                  <label className="text-[7px] text-slate-400 font-bold block">Detail Name</label>
                  <input
                    type="text"
                    id="custom-spec-key"
                    placeholder="e.g. GPU"
                    className="w-full bg-white border border-slate-200 px-2 py-1.5 text-[10px] rounded-lg"
                  />
                </div>
                <div className="flex-grow">
                  <label className="text-[7px] text-slate-400 font-bold block">Property Value</label>
                  <input
                    type="text"
                    id="custom-spec-val"
                    placeholder="e.g. RTX 3050"
                    className="w-full bg-white border border-slate-200 px-2 py-1.5 text-[10px] rounded-lg"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const kInput = document.getElementById("custom-spec-key") as HTMLInputElement;
                    const vInput = document.getElementById("custom-spec-val") as HTMLInputElement;
                    if (kInput && vInput && kInput.value.trim() !== "") {
                      if (triggerHaptic) triggerHaptic("success");
                      const keyName = kInput.value.trim();
                      setSpecs(prev => ({
                        ...prev,
                        [keyName]: vInput.value.trim()
                      }));
                      kInput.value = "";
                      vInput.value = "";
                    }
                  }}
                  className="bg-slate-800 hover:bg-slate-700 text-white px-2.5 py-1.5 rounded-lg text-[9px] font-bold uppercase transition-all"
                >
                  Add Custom Spec
                </button>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-[9px] uppercase text-slate-450 font-black block mb-1">Listing Description</label>
            <textarea
              id="input-product-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-xl h-14"
              placeholder="e.g. pristine condition, original box, negotiated price details..."
            />
          </div>

          <button
            type="submit"
            id="btn-submit-product"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs py-3.5 rounded-xl shadow-xs active:scale-95 transition-all text-center"
          >
            Publish Advertisement
          </button>
        </form>

      </div>
    </div>
  );
}
