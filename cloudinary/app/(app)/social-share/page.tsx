"use client"

import React, {useState, useEffect, useRef} from 'react'
import { CldImage } from 'next-cloudinary';

const socialFormats = {
    "Instagram Square (1:1)": { width: 1080, height: 1080, aspectRatio: "1:1" },
    "Instagram Portrait (4:5)": { width: 1080, height: 1350, aspectRatio: "4:5" },
    "Twitter Post (16:9)": { width: 1200, height: 675, aspectRatio: "16:9" },
    "Twitter Header (3:1)": { width: 1500, height: 500, aspectRatio: "3:1" },
    "Facebook Cover (205:78)": { width: 820, height: 312, aspectRatio: "205:78" },
  };

  type SocialFormat = keyof typeof socialFormats;

  export default function SocialShare() {
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [selectedFormat, setSelectedFormat] = useState<SocialFormat>("Instagram Square (1:1)");
    const [isUploading, setIsUploading] = useState(false);
    const [isTransforming, setIsTransforming] = useState(false);
    const imageRef = useRef<HTMLImageElement>(null);


    useEffect(() => {
        if(uploadedImage){
            setIsTransforming(true);
        }
    }, [selectedFormat, uploadedImage])

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if(!file) return;
        setIsUploading(true);
        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch("/api/image-upload", {
                method: "POST",
                body: formData
            })

            if(!response.ok) throw new Error("Failed to upload image");

            const data = await response.json();
            setUploadedImage(data.publicId);


        } catch (error) {
            console.log(error)
            alert("Failed to upload image");
        } finally{
            setIsUploading(false);
        }
    };

    const handleDownload = () => {
        if(!imageRef.current) return;

        fetch(imageRef.current.src)
        .then((response) => response.blob())
        .then((blob) => {
            const url = window.URL.createObjectURL(blob)
            const link = document.createElement("a");
            link.href = url;
            link.download = `${selectedFormat
          .replace(/\s+/g, "_")
          .toLowerCase()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
            document.body.removeChild(link);
        })
    }


    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900">
          <div className="container mx-auto px-4 py-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-blue-600 bg-clip-text text-transparent mb-2">
                Social Media Creator
              </h1>
              <p className="text-gray-600 dark:text-gray-400">Transform your images for any social platform</p>
            </div>

            <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8">
              {/* Upload Section */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Upload & Configure</h2>
                
                {/* File Upload */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Upload Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl cursor-pointer bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-300 group"
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <div className="w-12 h-12 mb-3 bg-pink-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <span className="text-white text-2xl">📸</span>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        <span className="font-semibold">Click to upload</span> your image
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG, GIF up to 10MB</p>
                    </div>
                  </label>
                </div>

                {isUploading && (
                  <div className="mb-6">
                    <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                      <div className="bg-gradient-to-r from-pink-500 to-blue-600 h-2.5 rounded-full animate-pulse" style={{width: '45%'}}></div>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Uploading...</p>
                  </div>
                )}

                {/* Format Selection */}
                {uploadedImage && (
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      Social Media Format
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      {Object.entries(socialFormats).map(([format, dimensions]) => (
                        <button
                          key={format}
                          onClick={() => setSelectedFormat(format as SocialFormat)}
                          className={`p-3 rounded-lg border-2 transition-all duration-300 text-left ${
                            selectedFormat === format
                              ? 'border-pink-500 bg-pink-50 dark:bg-pink-900/20 text-pink-700 dark:text-pink-300'
                              : 'border-gray-200 dark:border-gray-600 hover:border-pink-300 dark:hover:border-pink-600'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-medium">{format}</span>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              {dimensions.width}×{dimensions.height}
                            </span>
                          </div>
                          <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            Aspect Ratio: {dimensions.aspectRatio}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Download Button */}
                {uploadedImage && (
                  <button
                    onClick={handleDownload}
                    className="w-full px-6 py-3 bg-gradient-to-r from-pink-500 to-blue-600 hover:from-pink-600 hover:to-blue-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300 overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                    <div className="relative flex items-center justify-center space-x-2">
                      <span className="text-xl">⬇️</span>
                      <span>Download Image</span>
                    </div>
                  </button>
                )}
              </div>

              {/* Preview Section */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Preview</h2>
                
                {uploadedImage ? (
                  <div className="space-y-4">
                    <div className="bg-gray-100 dark:bg-gray-700 rounded-xl p-4">
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {selectedFormat} • {socialFormats[selectedFormat].width}×{socialFormats[selectedFormat].height}
                      </div>
                      <div className="flex justify-center relative">
                        {isTransforming && (
                          <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-800/80 z-10 rounded-lg">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
                          </div>
                        )}
                        <div 
                          className="relative overflow-hidden rounded-lg shadow-lg border-2 border-gray-200 dark:border-gray-600"
                          style={{
                            width: Math.min(400, socialFormats[selectedFormat].width / 2),
                            height: Math.min(400, socialFormats[selectedFormat].height / 2),
                            aspectRatio: socialFormats[selectedFormat].aspectRatio
                          }}
                        >
                          <CldImage
                            width={socialFormats[selectedFormat].width}
                            height={socialFormats[selectedFormat].height}
                            crop="fill"
                            gravity="auto"
                            src={uploadedImage}
                            alt="Social Media Image"
                            ref={imageRef}
                            className="w-full h-full object-cover"
                            onLoad={() => setIsTransforming(false)}
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-3 rounded-lg">
                        <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">Width</div>
                        <div className="text-sm font-bold text-blue-800 dark:text-blue-200">{socialFormats[selectedFormat].width}px</div>
                      </div>
                      <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 p-3 rounded-lg">
                        <div className="text-xs text-green-600 dark:text-green-400 font-medium">Height</div>
                        <div className="text-sm font-bold text-green-800 dark:text-green-200">{socialFormats[selectedFormat].height}px</div>
                      </div>
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 p-3 rounded-lg">
                        <div className="text-xs text-purple-600 dark:text-purple-400 font-medium">Ratio</div>
                        <div className="text-sm font-bold text-purple-800 dark:text-purple-200">{socialFormats[selectedFormat].aspectRatio}</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-gray-400">
                    <div className="w-20 h-20 mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                      <span className="text-3xl">🖼️</span>
                    </div>
                    <p className="text-lg font-medium mb-2">No image uploaded</p>
                    <p className="text-sm">Upload an image to see the preview</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      );
}