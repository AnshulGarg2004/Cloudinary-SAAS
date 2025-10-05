import React, {useState, useEffect, useCallback} from 'react'
import {getCldImageUrl, getCldVideoUrl} from "next-cloudinary"
import { Download, Clock, FileDown, FileUp } from "lucide-react";
import dayjs from 'dayjs';
import realtiveTime from "dayjs/plugin/relativeTime"
import {filesize} from "filesize"
import { Video } from '@/types';

dayjs.extend(realtiveTime)

interface VideoCardProps {
    video: Video;
    onDownload: (url: string, title: string) => void;
}

const  VideoCard: React.FC<VideoCardProps> = ({video, onDownload}) => {
    const [isHovered, setIsHovered] = useState(false)
    const [previewError, setPreviewError] = useState(false)

    const getThumbnailUrl = useCallback((publicId: string) => {
        return getCldImageUrl({
            src: publicId,
            width: 400,
            height: 225,
            crop: "fill",
            gravity: "auto",
            format: "jpg",
            quality: "auto",
            assetType: "video"
        })
    }, [])

    const getFullVideoUrl = useCallback((publicId: string) => {
        return getCldVideoUrl({
            src: publicId,
            width: 1920,
            height: 1080,

        })
    }, [])

    const getPreviewVideoUrl = useCallback((publicId: string) => {
        return getCldVideoUrl({
            src: publicId,
            width: 400,
            height: 225,
            quality: "auto",
            format: "mp4"
        })
    }, [])

    const formatSize = useCallback((size: number) => {
        return filesize(size)
    }, [])

    const formatDuration = useCallback((seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.round(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
      }, []);

      const compressionPercentage = Math.round(
        (1 - Number(video.compressedSize) / Number(video.originalSize)) * 100
      );

      useEffect(() => {
        setPreviewError(false);
      }, [isHovered]);

      const handlePreviewError = () => {
        setPreviewError(true);
      };

      return (
        <div
          className="group relative bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-500 ease-out overflow-hidden border border-gray-200 dark:border-gray-700"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <figure className="aspect-video relative overflow-hidden rounded-t-2xl">
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"></div>
            {isHovered ? (
              previewError ? (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900 dark:to-red-800">
                  <div className="text-center animate-pulse">
                    <div className="w-16 h-16 mx-auto mb-2 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-2xl">⚠</span>
                    </div>
                    <p className="text-red-600 dark:text-red-300 font-medium">Preview not available</p>
                  </div>
                </div>
              ) : (
                <video
                  src={getPreviewVideoUrl(video.publicId)}
                  autoPlay
                  muted
                  loop
                  className="w-full h-full object-cover transform scale-105 group-hover:scale-110 transition-transform duration-700"
                  onError={handlePreviewError}
                />
              )
            ) : (
              <img
                src={getThumbnailUrl(video.publicId)}
                alt={video.title}
                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
              />
            )}
            <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm px-3 py-1.5 rounded-full text-white text-sm flex items-center shadow-lg transform translate-y-0 group-hover:-translate-y-1 transition-transform duration-300">
              <Clock size={14} className="mr-1.5 animate-pulse" />
              <span className="font-medium">{formatDuration(video.duration)}</span>
            </div>
            <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="bg-white/20 backdrop-blur-sm rounded-full p-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              </div>
            </div>
          </figure>
          <div className="relative p-6 space-y-4">
            <div className="space-y-2">
              <h2 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent group-hover:from-blue-600 group-hover:to-purple-600 transition-all duration-500">
                {video.title}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 group-hover:text-gray-800 dark:group-hover:text-gray-200 transition-colors duration-300">
                {video.description}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500 flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                Uploaded {dayjs(video.createdAt).fromNow()}
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-3 rounded-xl border border-blue-200 dark:border-blue-700 transform group-hover:scale-105 transition-transform duration-300">
                <div className="flex items-center space-x-2 min-w-0">
                  <div className="p-2 bg-blue-500 rounded-lg flex-shrink-0">
                    <FileUp size={16} className="text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-blue-700 dark:text-blue-300">Original</div>
                    <div className="text-sm font-bold text-blue-900 dark:text-blue-100 truncate">{formatSize(Number(video.originalSize))}</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 p-3 rounded-xl border border-green-200 dark:border-green-700 transform group-hover:scale-105 transition-transform duration-300">
                <div className="flex items-center space-x-2 min-w-0">
                  <div className="p-2 bg-green-500 rounded-lg flex-shrink-0">
                    <FileDown size={16} className="text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-green-700 dark:text-green-300">Compressed</div>
                    <div className="text-sm font-bold text-green-900 dark:text-green-100 truncate">{formatSize(Number(video.compressedSize))}</div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-between items-center pt-2">
              <div className="flex items-center space-x-2">
                <div className="px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold rounded-full shadow-lg">
                  {compressionPercentage}% saved
                </div>
              </div>
              
              <button
                className="group/btn relative px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 overflow-hidden"
                onClick={() => onDownload(getFullVideoUrl(video.publicId), video.title)}
              >
                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700"></div>
                <div className="relative flex items-center space-x-2">
                  <Download size={16} className="animate-bounce" />
                  <span>Download</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      );
}

export default VideoCard